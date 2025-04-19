import {auth} from '@/src/config/firebase';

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
 * Cancel the current user's subscription at the end of the billing period
 * @returns A message confirming the cancellation
 */
export const cancelSubscription = async (): Promise<string> => {
    try {
        const headers = await getAuthHeaders();

        const response = await fetch(`${API_BASE_URL}/payment/cancel-subscription`, {
            method: 'POST',
            headers,
        });

        if (!response.ok) {
            const errorText = await response.text();

            let errorData;
            try {
                errorData = JSON.parse(errorText);
            } catch (e) {
                throw new Error(`Failed to cancel subscription: ${errorText}`);
            }

            throw new Error(errorData.error || 'Failed to cancel subscription');
        }

        const message = await response.text();
        return message;
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred while canceling subscription');
    }
}; 