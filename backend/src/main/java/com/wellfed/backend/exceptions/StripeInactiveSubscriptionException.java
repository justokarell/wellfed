package com.wellfed.backend.exceptions;

/**
 * Exception thrown when a subscription is required but not active.
 */
public class StripeInactiveSubscriptionException extends RuntimeException {

    public StripeInactiveSubscriptionException(String message) {
        super(message);
    }

    public StripeInactiveSubscriptionException(String message, Throwable cause) {
        super(message, cause);
    }
}
