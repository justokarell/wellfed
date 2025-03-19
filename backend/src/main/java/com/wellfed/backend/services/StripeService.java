package com.wellfed.backend.services;

import com.stripe.Stripe;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import com.stripe.param.checkout.SessionCreateParams;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.exceptions.CustomRuntimeException;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.repositories.UserRepository;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.PostConstruct;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Service
public class StripeService {
    private static final Logger log = LoggerFactory.getLogger(StripeService.class);

    @Value("${stripe.test.secret.key}")
    private String stripeSecretKey;

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    @Value("${frontend.url}")
    private String frontendUrl;

    @Autowired
    private UserRepository userRepository;

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }

    /**
     * Creates a Stripe checkout session for a user after checking if they already have an active subscription
     *
     * @param firebaseUid The Firebase UID of the user
     * @param priceId     The Stripe price ID for the product
     * @return A map containing the checkout session URL or a message if the user already has an active subscription
     */
    public Map<String, Object> createCheckoutSession(String firebaseUid, String priceId) {
        if (StringUtils.isBlank(priceId)) {
            throw new CustomRuntimeException("Price ID cannot be null or empty");
        }

        // Check if user already has an active subscription using the non-cached method
        Map<String, Object> subscriptionStatus = getSubscriptionStatusInternal(firebaseUid);
        boolean hasActiveSubscription = (boolean) subscriptionStatus.getOrDefault("hasActiveSubscription", false);

        if (hasActiveSubscription) {
            log.info("User {} already has an active subscription", firebaseUid);
            Map<String, Object> response = new HashMap<>();
            response.put("alreadySubscribed", true);
            response.put("message", "You already have an active subscription");
            return response;
        }

        try {
            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                    .orElseThrow(() -> new UserNotFoundException("User not found"));

            // Set up success and cancel URLs
            String successUrl = frontendUrl + "/payment/success?session_id={CHECKOUT_SESSION_ID}";
            String cancelUrl = frontendUrl + "/payment/cancel?session_id={CHECKOUT_SESSION_ID}";

            // Create checkout session parameters with compatible methods
            SessionCreateParams.Builder paramsBuilder = SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
                    .setSuccessUrl(successUrl)
                    .setCancelUrl(cancelUrl)
                    .setCustomerEmail(user.getEmail())
                    .addLineItem(
                            SessionCreateParams.LineItem.builder()
                                    .setPrice(priceId)
                                    .setQuantity(1L)
                                    .build()
                    )
                    .setClientReferenceId(firebaseUid) // Store the Firebase UID for webhook processing
                    .setBillingAddressCollection(SessionCreateParams.BillingAddressCollection.REQUIRED)
                    .setAllowPromotionCodes(true)
                    .addAllPaymentMethodType(java.util.Arrays.asList(
                            SessionCreateParams.PaymentMethodType.CARD
                    ));

            // Create the checkout session
            Session session = Session.create(paramsBuilder.build());

            Map<String, Object> response = new HashMap<>();
            response.put("alreadySubscribed", false);
            response.put("url", session.getUrl());

            return response;
        } catch (StripeException e) {
            log.error("Error creating checkout session", e);
            throw new CustomRuntimeException("Failed to create checkout session: " + e.getMessage());
        }
    }

    /**
     * Handles a Stripe webhook event
     *
     * @param payload   The webhook payload
     * @param sigHeader The Stripe signature header
     * @return The processed event
     */
    @Transactional
    public Event handleWebhookEvent(String payload, String sigHeader) {
        try {
            // Verify the webhook signature
            Event event = Webhook.constructEvent(payload, sigHeader, webhookSecret);

            // Process different event types
            switch (event.getType()) {
                case "invoice.paid":
                    handleInvoicePaidSucceeded(event);
                    break;
                case "checkout.session.completed":
                    handleCheckoutSessionCompleted(event);
                    break;
                case "customer.subscription.updated":
                    handleSubscriptionUpdated(event);
                    break;
                case "customer.subscription.deleted":
                    handleSubscriptionDeleted(event);
                    break;
                case "invoice.payment_failed":
                    handleInvoicePaymentFailed(event);
                    break;
                default:
                    log.info("Unhandled event type: {}", event.getType());
            }

            return event;
        } catch (SignatureVerificationException e) {
            log.error("Invalid signature", e);
            throw new CustomRuntimeException("Invalid webhook signature");
        } catch (Exception e) {
            log.error("Error processing webhook", e);
            throw new CustomRuntimeException("Error processing webhook: " + e.getMessage());
        }
    }

    /**
     * Handles a checkout.session.completed event
     *
     * @param event The Stripe event
     */
    @CacheEvict(value = "subscriptionStatus", key = "#result.firebaseUid")
    public void handleCheckoutSessionCompleted(Event event) {
        Session session = (Session) event.getDataObjectDeserializer().getObject().orElse(null);
        if (session == null) {
            log.error("Could not deserialize session from event");
            throw new CustomRuntimeException("Could not deserialize session from event");
        }

        String firebaseUid = session.getClientReferenceId();
        if (firebaseUid == null) {
            // Try to get Firebase UID from metadata
            Map<String, String> metadata = session.getMetadata();
            if (metadata != null && metadata.containsKey("firebase_uid")) {
                firebaseUid = metadata.get("firebase_uid");
            } else {
                log.error("No Firebase UID found in session");
                throw new CustomRuntimeException("No Firebase UID found in session");
            }
        }

        try {
            // Find the user and update their payment ID
            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                    .orElseThrow(() -> new UserNotFoundException("User not found"));

            // For subscriptions, store the subscription ID
            if (session.getSubscription() != null) {
                user.setStripePaymentId(session.getSubscription());
                log.info("Subscription ID: {}", session.getSubscription());
            }

            // Store the customer ID if available
            if (session.getCustomer() != null) {
                user.setStripeCustomerId(session.getCustomer());
                log.info("Customer ID: {}", session.getCustomer());
            }

            userRepository.save(user);

            log.info("Updated user {} with Stripe subscription ID {} and customer ID {}",
                    user.getEmail(),
                    session.getSubscription(),
                    session.getCustomer());

        } catch (Exception e) {
            log.error("Error updating user with subscription ID", e);
            throw new CustomRuntimeException("Error updating user with subscription ID: " + e.getMessage());
        }
    }

    /**
     * Handles an invoice.paid event
     *
     * @param event The Stripe event
     */
    public void handleInvoicePaidSucceeded(Event event) {
        Invoice invoice = (Invoice) event.getDataObjectDeserializer().getObject().orElse(null);
        if (invoice == null) {
            log.error("Could not deserialize invoice from event");
            return;
        }

        String subscriptionId = invoice.getSubscription();
        if (subscriptionId == null) {
            log.error("No subscription ID found in invoice");
            return;
        }

        log.info("Invoice paid for subscription: {}", subscriptionId);

        try {
            // Find user by subscription ID
            UserEntity user = userRepository.findByStripePaymentId(subscriptionId).orElse(null);
            if (user == null) {
                // If user not found by subscription ID, try to find by customer ID
                String customerId = invoice.getCustomer();
                if (customerId != null) {
                    user = userRepository.findByStripeCustomerId(customerId).orElse(null);
                }

                if (user == null) {
                    log.error("Could not find user for subscription ID: {} or customer ID: {}",
                            subscriptionId, invoice.getCustomer());
                    return;
                }

                // Update the user's subscription ID since we found them by customer ID
                user.setStripePaymentId(subscriptionId);
                log.info("Updated user {} with subscription ID {}", user.getEmail(), subscriptionId);
            }

            // Make sure customer ID is also set
            if (user.getStripeCustomerId() == null && invoice.getCustomer() != null) {
                user.setStripeCustomerId(invoice.getCustomer());
                log.info("Updated user {} with customer ID {}", user.getEmail(), invoice.getCustomer());
            }

            // Save the user and clear cache
            userRepository.save(user);
            clearSubscriptionStatusCache(user.getFirebaseUid());

            log.info("Successfully processed invoice payment for user: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Error processing invoice payment", e);
        }
    }

    /**
     * Handles a customer.subscription.updated event
     *
     * @param event The Stripe event
     */
    public void handleSubscriptionUpdated(Event event) {
        Subscription subscription = (Subscription) event.getDataObjectDeserializer().getObject().orElse(null);
        if (subscription == null) {
            log.error("Could not deserialize subscription from event");
            return;
        }

        log.info("Subscription updated: {}", subscription.getId());

        // Find user by subscription ID and update cache
        UserEntity user = userRepository.findByStripePaymentId(subscription.getId()).orElse(null);
        if (user != null) {
            // Clear cache for this user
            clearSubscriptionStatusCache(user.getFirebaseUid());
            log.info("Cleared subscription cache for user: {}", user.getEmail());
        }
    }

    /**
     * Handles a customer.subscription.deleted event
     *
     * @param event The Stripe event
     */
    public void handleSubscriptionDeleted(Event event) {
        Subscription subscription = (Subscription) event.getDataObjectDeserializer().getObject().orElse(null);
        if (subscription == null) {
            log.error("Could not deserialize subscription from event");
            return;
        }

        log.info("Subscription deleted: {}", subscription.getId());

        // Find user by subscription ID
        UserEntity user = userRepository.findByStripePaymentId(subscription.getId()).orElse(null);
        if (user != null) {
            // Clear cache for this user
            clearSubscriptionStatusCache(user.getFirebaseUid());
            log.info("Cleared subscription cache for user: {}", user.getEmail());
        }
    }

    /**
     * Handles an invoice.payment_failed event
     *
     * @param event The Stripe event
     */
    public void handleInvoicePaymentFailed(Event event) {
        Invoice invoice = (Invoice) event.getDataObjectDeserializer().getObject().orElse(null);
        if (invoice == null || invoice.getSubscription() == null) {
            log.error("Could not deserialize invoice from event or no subscription found");
            return;
        }

        log.info("Invoice payment failed for subscription: {}", invoice.getSubscription());

        // Find user by subscription ID
        UserEntity user = userRepository.findByStripePaymentId(invoice.getSubscription()).orElse(null);
        if (user != null) {
            // Clear cache for this user
            clearSubscriptionStatusCache(user.getFirebaseUid());
            log.info("Cleared subscription cache for user: {}", user.getEmail());
        }
    }

    /**
     * Clears the subscription status cache for a user
     *
     * @param firebaseUid The Firebase UID of the user
     */
    @CacheEvict(value = "subscriptionStatus", key = "#firebaseUid")
    public void clearSubscriptionStatusCache(String firebaseUid) {
        log.info("Cleared subscription status cache for user: {}", firebaseUid);
    }

    /**
     * Gets the subscription status for a user - cached version for external calls
     *
     * @param firebaseUid The Firebase UID of the user
     * @return A map containing subscription status information
     */
    @Cacheable(value = "subscriptionStatus", key = "#firebaseUid", unless = "#result == null")
    public Map<String, Object> getSubscriptionStatus(String firebaseUid) {
        return getSubscriptionStatusInternal(firebaseUid);
    }

    /**
     * Internal method to get subscription status without caching
     * This avoids the self-invocation issue with Spring's caching
     *
     * @param firebaseUid The Firebase UID of the user
     * @return A map containing subscription status information
     */
    private Map<String, Object> getSubscriptionStatusInternal(String firebaseUid) {
        try {
            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                    .orElseThrow(() -> new UserNotFoundException("User not found"));

            String subscriptionId = user.getStripePaymentId();
            if (subscriptionId == null || subscriptionId.isEmpty()) {
                return Map.of(
                        "hasActiveSubscription", false,
                        "message", "No subscription found"
                );
            }

            // Check if the ID is a subscription ID (starts with "sub_")
            if (!subscriptionId.startsWith("sub_")) {
                return Map.of(
                        "hasActiveSubscription", false,
                        "message", "Invalid subscription ID format"
                );
            }

            // Retrieve the subscription from Stripe
            Subscription subscription = Subscription.retrieve(subscriptionId);

            boolean isActive = "active".equals(subscription.getStatus());
            long currentPeriodEnd = subscription.getCurrentPeriodEnd();
            boolean cancelAtPeriodEnd = subscription.getCancelAtPeriodEnd();

            Map<String, Object> result = new HashMap<>();
            result.put("hasActiveSubscription", isActive);
            result.put("subscriptionStatus", subscription.getStatus());
            result.put("currentPeriodEnd", currentPeriodEnd);
            result.put("currentPeriodEndDate", Instant.ofEpochSecond(currentPeriodEnd).toString());
            result.put("cancelAtPeriodEnd", cancelAtPeriodEnd);

            if (subscription.getItems() != null && subscription.getItems().getData() != null && !subscription.getItems().getData().isEmpty()) {
                SubscriptionItem item = subscription.getItems().getData().get(0);
                if (item.getPrice() != null) {
                    result.put("planId", item.getPrice().getId());
                    result.put("planName", item.getPrice().getNickname());
                    result.put("planAmount", item.getPrice().getUnitAmount());
                    result.put("planCurrency", item.getPrice().getCurrency());
                    result.put("planInterval", item.getPrice().getRecurring().getInterval());
                }
            }

            return result;
        } catch (UserNotFoundException e) {
            throw e;
        } catch (StripeException e) {
            log.error("Error retrieving subscription", e);
            return Map.of(
                    "hasActiveSubscription", false,
                    "error", "Failed to retrieve subscription: " + e.getMessage()
            );
        } catch (Exception e) {
            log.error("Unexpected error checking subscription status", e);
            return Map.of(
                    "hasActiveSubscription", false,
                    "error", "Unexpected error: " + e.getMessage()
            );
        }
    }
} 