import {useState, useEffect, useRef, useCallback} from 'react';
import {useAuth} from '@/src/context/AuthContext';
import {getSubscriptionStatus} from '../services/paymentApi';

/**
 * Custom hook to check if the current user has an active subscription
 * @returns An object containing loading state, subscription status, error if any, and a refresh function
 */
export const useSubscriptionStatus = () => {
    const {currentUser, loading: authLoading} = useAuth();
    const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Store subscription status check in a ref to prevent multiple checks in quick succession
    const isCheckingRef = useRef<boolean>(false);
    // Track the current user ID to detect changes
    const currentUserIdRef = useRef<string | null>(null);

    /**
     * Fetches subscription status from the backend API
     * This is an internal function that handles the actual API call
     */
    const fetchSubscriptionStatus = useCallback(async () => {
        // If already checking or no user, don't proceed
        if (isCheckingRef.current || !currentUser) {
            return;
        }

        isCheckingRef.current = true;
        setLoading(true);
        setError(null);

        try {
            const subscriptionStatus = await getSubscriptionStatus();
            setIsSubscribed(!!subscriptionStatus);
        } catch (err: any) {
            console.error('Error checking subscription status:', err);
            setError(err.message || 'Failed to check subscription status');
            setIsSubscribed(false);
        } finally {
            setLoading(false);
            isCheckingRef.current = false;
        }
    }, [currentUser]);

    /**
     * Public method to force a refresh of the subscription status
     * This can be called when you know the subscription status might have changed
     */
    const refreshSubscriptionStatus = useCallback(() => {
        return fetchSubscriptionStatus();
    }, [fetchSubscriptionStatus]);

    // Check subscription status when auth state changes
    useEffect(() => {
        // Skip if auth is still loading
        if (authLoading) {
            return;
        }

        // If user changed or logged out, update our tracking
        const newUserId = currentUser?.uid || null;
        if (newUserId !== currentUserIdRef.current) {
            currentUserIdRef.current = newUserId;

            // Reset subscription status if logged out
            if (!newUserId) {
                setIsSubscribed(false);
                setLoading(false);
                return;
            }

            // If logged in with a new user, check subscription
            fetchSubscriptionStatus();
        }
    }, [currentUser, authLoading, fetchSubscriptionStatus]);

    // Combine auth loading with our internal loading state
    const isLoading = authLoading || loading;

    return {
        isSubscribed,
        loading: isLoading,
        error,
        refreshSubscriptionStatus
    };
}; 