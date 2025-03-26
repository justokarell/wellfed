import {auth} from '@/src/config/firebase';
import {StripeCheckoutResponseDTO, SubscriptionStatusResponse} from '../types/stripeTypes';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

/**
 * Get authentication headers for API requests
 * @returns Headers with authentication token
 */
const getAuthHeaders = async () => {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('User not authenticated');
    }

    const token = await user.getIdToken(false);

    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
};


/**
 * Create a Stripe checkout session
 * @param priceId The Stripe price ID for the product
 * @returns The checkout session response with URL, message and subscription status
 */
export const createCheckoutSession = async (priceId: string): Promise<StripeCheckoutResponseDTO> => {
    try {
        const headers = await getAuthHeaders();

        const response = await fetch(`${API_BASE_URL}/payment/create-checkout-session`, {
            method: 'POST',
            headers,
            body: JSON.stringify({priceId})
        });

        if (!response.ok) {
            const errorText = await response.text();

            let errorData;
            try {
                errorData = JSON.parse(errorText);
            } catch (e) {
                throw new Error(`Failed to create checkout session: ${errorText}`);
            }

            throw new Error(errorData.error || 'Failed to create checkout session');
        }

        const data = await response.json();
        return data as StripeCheckoutResponseDTO;
    } catch (error) {
        throw error;
    }
};

/**
 * Get the current user's subscription status
 * @returns Subscription status information
 */
export const getSubscriptionStatus = async (): Promise<SubscriptionStatusResponse> => {
    try {
        const headers = await getAuthHeaders();

        const response = await fetch(`${API_BASE_URL}/payment/subscription-status`, {
            method: 'GET',
            headers,
            cache: 'no-store' // Prevent browser caching
        });


        if (!response.ok) {
            const errorText = await response.text();

            // For new users, it's normal to not have a subscription yet
            // Return a default "no subscription" status instead of throwing an error
            if (response.status === 404) {
                return {
                    active: false
                };
            }

            let errorData;
            try {
                errorData = JSON.parse(errorText);
            } catch (e) {
                throw new Error(`Failed to get subscription status: ${errorText}`);
            }

            throw new Error(errorData.error || 'Failed to get subscription status');
        }

        const data = await response.json();

        // Map the response to our SubscriptionStatusResponse type
        return {
            active: !!data.active
        };
    } catch (error) {
        // Return a default response instead of throwing for better UX
        return {
            active: false
        };
    }
};
