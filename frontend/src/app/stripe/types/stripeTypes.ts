/**
 * Response from the checkout session creation endpoint
 */
export interface StripeCheckoutResponseDTO {
    url: string | null;
    message: string | null;
    alreadySubscribed: boolean;
}

/**
 * Response from the subscription status endpoint
 */
export interface SubscriptionStatusResponse {
    active: boolean;
} 