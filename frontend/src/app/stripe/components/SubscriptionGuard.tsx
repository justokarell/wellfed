import React, {useEffect, useState} from 'react';
import {useRouter} from 'next/router';
import {useAuth} from '@/src/context/AuthContext';
import {useSubscriptionStatus} from '../hooks/useSubscriptionStatus';
import SubscriptionPrompt from './SubscriptionPrompt';
import {useTheme} from '@/src/context/ThemeContext';

interface SubscriptionGuardProps {
    children: React.ReactNode;
    title?: string;
    message?: string;
    returnPath?: string;
    returnButtonText?: string;
    fallback?: React.ReactNode;
    loadingComponent?: React.ReactNode;
}

/**
 * A guard component that only renders its children if the user has an active subscription.
 * Uses the improved AuthContext with caching to reduce Firebase API calls.
 */
const SubscriptionGuard: React.FC<SubscriptionGuardProps> = ({
                                                                 children,
                                                                 title = "This feature requires a Subscription",
                                                                 message = "Sign up below to get access to all WellFed features!",
                                                                 returnPath = '/',
                                                                 returnButtonText = "Return to Home",
                                                                 fallback,
                                                                 loadingComponent
                                                             }) => {
        
    const router = useRouter();
    const {isDarkMode} = useTheme();
    const {currentUser, loading: authLoading} = useAuth();
    const {isSubscribed, loading: subscriptionLoading, error} = useSubscriptionStatus();
    const [hasRedirected, setHasRedirected] = useState(false);

    // Handle theme update to prevent white flash
    useEffect(() => {
        // Set the appropriate theme class on the body
        if (isDarkMode) {
            document.body.classList.add('dark-theme');
            document.body.classList.remove('light-theme');
        } else {
            document.body.classList.add('light-theme');
            document.body.classList.remove('dark-theme');
        }
    }, [isDarkMode]);

    // Handle auth redirection
    useEffect(() => {
        // Only redirect if we're sure the user is not authenticated
        // and we haven't already redirected (prevents redirect loops)
        if (!authLoading && !currentUser && !hasRedirected) {
            const currentPath = router.asPath;
            if (currentPath !== '/login') {
                // Store current path for redirect after login
                sessionStorage.setItem('redirectAfterLogin', currentPath);
                setHasRedirected(true);
                router.replace('/login');
            }
        }

        // Reset the redirect flag if user is authenticated
        if (currentUser && hasRedirected) {
            setHasRedirected(false);
        }
    }, [authLoading, currentUser, router, hasRedirected]);

    // Show loading component or null during initial loading
    // But don't show loading if we already have cached data
    if (authLoading || (currentUser && subscriptionLoading)) {
        return loadingComponent || null;
    }

    // If user not authenticated, show nothing (redirect handled in useEffect)
    if (!currentUser) {
        return null;
    }

    // If there was an error and we have a fallback, show it
    if (error && fallback) {
        return <>{fallback}</>;
    }

    // If user has active subscription, show the protected content
    if (isSubscribed) {
        return <>{children}</>;
    }

    // Otherwise, show the subscription prompt
    return (
        <SubscriptionPrompt
            title={title}
            message={message}
            onReturn={() => router.push(returnPath)}
            returnButtonText={returnButtonText}
        />
    );
};

export default SubscriptionGuard; 