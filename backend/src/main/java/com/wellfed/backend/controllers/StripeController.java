package com.wellfed.backend.controllers;

import com.stripe.model.Event;
import com.wellfed.backend.dtosToFrontend.StripeCheckoutResponseDTO;
import com.wellfed.backend.dtosToFrontend.StripeSubscriptionStatusResponseDTO;
import com.wellfed.backend.exceptions.CustomRuntimeException;
import com.wellfed.backend.services.StripeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(
        origins = "${frontend.url}",
        allowedHeaders = {"Accept-Encoding", "Content-Type", "Stripe-Signature"},
        exposedHeaders = {"Content-Encoding"}
)
public class StripeController {
    private static final Logger log = LoggerFactory.getLogger(StripeController.class);

    @Autowired
    private StripeService stripeService;

    /**
     * Creates a checkout session for the authenticated user
     *
     * @param authentication The authentication object containing the user's Firebase UID
     * @param requestBody    The request body containing the price ID
     * @return The checkout session URL
     */
    @PostMapping("/create-checkout-session")
    public ResponseEntity<?> createCheckoutSession(
            Authentication authentication,
            @RequestBody Map<String, String> requestBody) {

        try {
            String firebaseUid = authentication.getPrincipal().toString();
            String priceId = requestBody.get("priceId");

            log.info("Creating checkout session for user {} with price ID {}", firebaseUid, priceId);

            // Use the service method that includes subscription check
            StripeCheckoutResponseDTO result = stripeService.createCheckoutSession(firebaseUid, priceId);

            return ResponseEntity.ok(result);
        } catch (CustomRuntimeException e) {
            log.error("Error creating checkout session", e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Handles Stripe webhook events
     *
     * @param payload   The webhook payload
     * @param sigHeader The Stripe signature header
     * @return A response indicating the event was received
     */
    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        try {
            Event event = stripeService.handleWebhookEvent(payload, sigHeader);
            log.info("Successfully processed webhook event: {}", event.getType());
            return ResponseEntity.ok("Webhook processed successfully");
        } catch (Exception e) {
            log.error("Error processing webhook", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Error processing webhook: " + e.getMessage());
        }
    }

    /**
     * Checks if the current user has an active subscription
     *
     * @param authentication The authentication object containing the user's Firebase UID
     * @return Subscription status information
     */
    @GetMapping("/subscription-status")
    public ResponseEntity<StripeSubscriptionStatusResponseDTO> getSubscriptionStatus(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        StripeSubscriptionStatusResponseDTO subscriptionStatus = stripeService.getSubscriptionStatus(firebaseUid);
        return ResponseEntity.ok(subscriptionStatus);
    }

    /**
     * Cancels the current user's subscription at the end of the billing period
     *
     * @param authentication The authentication object containing the user's Firebase UID
     * @return A message indicating the subscription was canceled
     */
    @PostMapping("/cancel-subscription")
    public ResponseEntity<String> cancelSubscription(Authentication authentication) {
        try {
            String firebaseUid = authentication.getPrincipal().toString();
            log.info("Canceling subscription for user {}", firebaseUid);

            String result = stripeService.cancelSubscriptionEntryPoint(firebaseUid);
            return ResponseEntity.ok(result);
        } catch (CustomRuntimeException e) {
            log.error("Error canceling subscription", e);
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            log.error("Unexpected error canceling subscription", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("An unexpected error occurred while canceling your subscription");
        }
    }

} 