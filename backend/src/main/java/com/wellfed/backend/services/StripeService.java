package com.wellfed.backend.services;

import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.net.Webhook;
import com.stripe.param.SubscriptionUpdateParams;
import com.stripe.param.checkout.SessionCreateParams;
import com.wellfed.backend.dtosToFrontend.StripeCheckoutResponseDTO;
import com.wellfed.backend.dtosToFrontend.StripeSubscriptionStatusResponseDTO;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.enums.StripeProducts;
import com.wellfed.backend.enums.StripeSubscriptionStatus;
import com.wellfed.backend.exceptions.CustomRuntimeException;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.repositories.UserRepository;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Map;


@Service
public class StripeService {
    private static final Logger log = LoggerFactory.getLogger(StripeService.class);

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    @Value("${frontend.url}")
    private String frontendUrl;

    @Autowired
    private UserRepository userRepository;

    /**
     * Creates RequestOptions with the Stripe API key
     *
     * @return RequestOptions with API key set
     */
    private RequestOptions createRequestOptions() {
        return RequestOptions.builder()
                .setApiKey(stripeSecretKey)
                .build();
    }

    /**
     * Creates a Stripe checkout session for a user after checking if they already have an active subscription
     *
     * @param firebaseUid The Firebase UID of the user
     * @param priceId     The Stripe price ID for the product
     * @return A DTO containing the checkout session URL or a message if the user already has an active subscription
     */
    public StripeCheckoutResponseDTO createCheckoutSession(String firebaseUid, String priceId) {
        if (StringUtils.isBlank(priceId)) {
            throw new CustomRuntimeException("Price ID cannot be null or empty");
        }

        // Validate that the price ID matches one of our defined products
        if (!StripeProducts.isValidPriceId(priceId)) {
            log.error("User: {} used an invalid price id: {}", firebaseUid, priceId);
            throw new CustomRuntimeException("Invalid price ID provided");
        }

        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        StripeCheckoutResponseDTO stripeCheckoutResponseDTO = new StripeCheckoutResponseDTO();

        // Check if user already has an active subscription using the non-cached method
        StripeSubscriptionStatusResponseDTO subscriptionStatusResponseDTO = getSubscriptionStatusInternal(firebaseUid);
        boolean hasActiveSubscription = subscriptionStatusResponseDTO.isActive();

        if (hasActiveSubscription) {
            log.info("User {} already has an active subscription", firebaseUid);
            stripeCheckoutResponseDTO.setAlreadySubscribed(true);
            stripeCheckoutResponseDTO.setMessage("You already have an active subscription");
            stripeCheckoutResponseDTO.setUrl(null);
            return stripeCheckoutResponseDTO;
        }

        try {
            // Use utility method to create RequestOptions
            RequestOptions requestOptions = createRequestOptions();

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
                            SessionCreateParams.PaymentMethodType.CARD,
                            SessionCreateParams.PaymentMethodType.US_BANK_ACCOUNT
                    ));

            // Create the checkout session with RequestOptions
            Session session = Session.create(paramsBuilder.build(), requestOptions);

            stripeCheckoutResponseDTO.setAlreadySubscribed(false);
            stripeCheckoutResponseDTO.setUrl(session.getUrl());
            stripeCheckoutResponseDTO.setMessage(null);

            return stripeCheckoutResponseDTO;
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
            }

            // Store the customer ID if available
            if (session.getCustomer() != null) {
                user.setStripeCustomerId(session.getCustomer());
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
            user.setStripeSubscriptionStatus(StripeSubscriptionStatus.ACTIVE);
            userRepository.save(user);
//            clearSubscriptionStatusCache(user.getFirebaseUid());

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

        String subscriptionId = subscription.getId();
        if (subscriptionId == null) {
            log.error("No subscription ID found in updated subscription event");
            return;
        }

        // Find user by subscription ID
        UserEntity user = userRepository.findByStripePaymentId(subscriptionId).orElse(null);
        if (user == null) {
            log.error("Could not find user for subscription ID: {}", subscriptionId);
            return;
        }

        boolean userUpdated = false;

        // Update customer ID if it's available and different
        String customerId = subscription.getCustomer();
        if (customerId != null && !customerId.equals(user.getStripeCustomerId())) {
            user.setStripeCustomerId(customerId);
            log.info("Updated user {} with customer ID {}", user.getEmail(), customerId);
            userUpdated = true;
        }

        // Check is subscription was cancelled
        String reasonForCancellation = subscription.getCancellationDetails().getReason();
        if (reasonForCancellation != null && reasonForCancellation.equals("cancellation_requested")) {
            log.info("Stripe: User: {} with subscription ID {} requested to cancel their subscription", user.getEmail(), subscriptionId);
            user.setStripeSubscriptionStatus(StripeSubscriptionStatus.PENDING_CANCELLATION);
            userUpdated = true;
        }

        // Save user if any updates were made
        if (userUpdated) {
            userRepository.save(user);
        }

        // Clear cache for this user regardless of updates
//        clearSubscriptionStatusCache(user.getFirebaseUid());
        log.info("Cleared subscription cache for user: {}", user.getEmail());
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

        String subscriptionId = subscription.getId();
        if (subscriptionId == null) {
            log.error("No subscription ID found in deleted subscription event");
            return;
        }

        // Find user by subscription ID
        UserEntity user = userRepository.findByStripePaymentId(subscriptionId).orElse(null);
        if (user == null) {
            // Try to find by customer ID if available
            String customerId = subscription.getCustomer();
            if (customerId != null) {
                user = userRepository.findByStripeCustomerId(customerId).orElse(null);
            }

            if (user == null) {
                log.error("Could not find user for subscription ID: {} or customer ID: {}",
                        subscriptionId, subscription.getCustomer());
                return;
            }
        }

        // Check if this is the active subscription for the user
        if (subscriptionId.equals(user.getStripePaymentId())) {
            user.setStripeSubscriptionStatus(StripeSubscriptionStatus.CANCELED);
            log.info("Stripe: User {}'s active subscription {} is officially canceled", user.getEmail(), subscriptionId);

        }

        // Save user changes
        userRepository.save(user);

        // Clear cache for this user
//        clearSubscriptionStatusCache(user.getFirebaseUid());
        log.info("Cleared subscription cache for user: {}", user.getEmail());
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
//            clearSubscriptionStatusCache(user.getFirebaseUid());
            log.info("Cleared subscription cache for user: {}", user.getEmail());
        }
    }

    /**
     * Clears the subscription status cache for a user
     *
     * @param firebaseUid The Firebase UID of the user
     */
//    @CacheEvict(value = "subscriptionStatus", key = "#firebaseUid")
//    public void clearSubscriptionStatusCache(String firebaseUid) {
//        log.info("Cleared subscription status cache for user: {}", firebaseUid);
//    }

    /**
     * Gets the subscription status for a user - cached version for external calls
     *
     * @param firebaseUid The Firebase UID of the user
     * @return A map containing subscription status information
     */
//    @Cacheable(value = "subscriptionStatus", key = "#firebaseUid", unless = "#result == null")
    public StripeSubscriptionStatusResponseDTO getSubscriptionStatus(String firebaseUid) {
        return getSubscriptionStatusInternal(firebaseUid);
    }

    /**
     * Internal method to get subscription status without caching
     * This avoids the self-invocation issue with Spring's caching
     *
     * @param firebaseUid The Firebase UID of the user
     * @return A map containing subscription status information
     */
    private StripeSubscriptionStatusResponseDTO getSubscriptionStatusInternal(String firebaseUid) {
        StripeSubscriptionStatusResponseDTO subscriptionStatus = new StripeSubscriptionStatusResponseDTO();
        subscriptionStatus.setActive(false);
        try {
            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                    .orElseThrow(() -> new UserNotFoundException("User not found"));

            String subscriptionId = user.getStripePaymentId();
            if (subscriptionId == null || !subscriptionId.startsWith("sub_")) {
                log.info("No subscription or inactive subscription found");
                return subscriptionStatus;
            }

            // Use utility method to create RequestOptions
            RequestOptions requestOptions = createRequestOptions();

            // Retrieve the subscription from Stripe using RequestOptions
            Subscription subscription = Subscription.retrieve(subscriptionId, requestOptions);
            subscriptionStatus.setActive("active".equals(subscription.getStatus()));

            return subscriptionStatus;

        } catch (StripeException e) {
            log.error("Error retrieving subscription", e);
            return subscriptionStatus;
        } catch (Exception e) {
            log.error("Unexpected error checking subscription status", e);
            return subscriptionStatus;
        }
    }

    /**
     * Entry point for subscription cancellation, accessible from controller
     *
     * @param firebaseUid The Firebase UID of the user
     * @return A message indicating the subscription was canceled
     */
    @CacheEvict(value = "subscriptionStatus", key = "#firebaseUid")
    public String cancelSubscriptionEntryPoint(String firebaseUid) {
        return cancelSubscription(firebaseUid);
    }

    /**
     * Private implementation of subscription cancellation
     *
     * @param firebaseUid The Firebase UID of the user
     * @return A message indicating the subscription was canceled with the end date
     */
    private String cancelSubscription(String firebaseUid) {
        try {
            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                    .orElseThrow(() -> new UserNotFoundException("User not found"));

            String subscriptionId = user.getStripePaymentId();
            if (subscriptionId == null || !subscriptionId.startsWith("sub_")) {
                log.error("No active subscription found for user: {}", firebaseUid);
                throw new CustomRuntimeException("No active subscription found");
            }

            // Use utility method to create RequestOptions
            RequestOptions requestOptions = createRequestOptions();

            // Retrieve the subscription from Stripe
            Subscription subscription = Subscription.retrieve(subscriptionId, requestOptions);

            // Cancel the subscription at the end of the billing period
            SubscriptionUpdateParams params =
                    SubscriptionUpdateParams.builder()
                            .setCancelAtPeriodEnd(true)
                            .build();

            subscription = subscription.update(params, requestOptions);

            user.setStripeSubscriptionStatus(StripeSubscriptionStatus.PENDING_CANCELLATION);
            userRepository.save(user);

            // Get the cancellation date from current_period_end and format it
            Long periodEndTimestamp = subscription.getCurrentPeriodEnd();
            String formattedDate = formatTimestampToDate(periodEndTimestamp);

            log.info("Subscription {} for user {} scheduled for cancellation at period end ({})",
                    subscriptionId, firebaseUid, formattedDate);

            return "We're sorry to see you go! Your subscription to WellFed will be canceled on " + formattedDate + ". All WellFed features will be available to you until then";
        } catch (StripeException e) {
            log.error("Error canceling subscription", e);
            throw new CustomRuntimeException("Failed to cancel subscription: " + e.getMessage());
        } catch (Exception e) {
            log.error("Unexpected error canceling subscription", e);
            throw new CustomRuntimeException("An unexpected error occurred: " + e.getMessage());
        }
    }

    /**
     * Formats a Unix timestamp to a human-readable date string using modern Java time API
     *
     * @param timestamp Unix timestamp in seconds
     * @return Formatted date string (Month Day, Year)
     */
    private String formatTimestampToDate(Long timestamp) {
        if (timestamp == null) {
            return "unknown date";
        }

        // Convert seconds to an Instant (Java 8+ time API)
        Instant instant = java.time.Instant.ofEpochSecond(timestamp);

        // Convert to LocalDate in system default timezone
        LocalDate date = instant.atZone(java.time.ZoneId.systemDefault()).toLocalDate();

        // Format using DateTimeFormatter
        DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("MMMM d, yyyy");
        return date.format(formatter);
    }
} 