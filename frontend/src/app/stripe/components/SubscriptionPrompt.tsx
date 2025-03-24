import React, {useState} from 'react';
import {createCheckoutSession} from '../services/paymentApi';
import styles from './SubscriptionPrompt.module.css';
import {useTheme} from '@/src/context/ThemeContext';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';

interface SubscriptionPromptProps {
    title?: string;
    message?: string;
    returnButtonText?: string;
    onReturn?: () => void;
}

/**
 * Component that prompts users to subscribe when they try to access premium features
 */
const SubscriptionPrompt: React.FC<SubscriptionPromptProps> = ({
                                                                   title = "Subscription Required",
                                                                   message = "Sign up below to get access to all WellFed features!",
                                                                   returnButtonText = "Return to Home",
                                                                   onReturn
                                                               }) => {
    const {isDarkMode} = useTheme();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const WELLFED_SUBSCRIPTION_PRICE_ID = process.env.NEXT_PUBLIC_WELLFED_SUBSCRIPTION_PRICE_ID;

    const handleCheckout = async () => {
        if (!WELLFED_SUBSCRIPTION_PRICE_ID) {
            setError('Subscription price ID is not configured');
            return;
        }

        setLoading(true);
        try {
            const response = await createCheckoutSession(WELLFED_SUBSCRIPTION_PRICE_ID);

            if (response.alreadySubscribed) {
                // Refresh the page to show the protected content
                window.location.reload();
            } else if (response.url) {
                window.open(response.url, '_blank');
            } else {
                setError('No checkout URL was returned');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to start checkout process');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`${styles.pageContainer} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar/>
            <div>
                <div className={styles.container}>
                    <h1 className={styles.title}>{title}</h1>
                    <p className={styles.message}>{message}</p>

                    {error && <div className={styles.error}>{error}</div>}

                    <div className={styles.actions}>
                        <button
                            className={styles.subscribeButton}
                            onClick={handleCheckout}
                            disabled={loading}
                            type="button"
                        >
                            {loading ? 'Processing...' : 'Subscribe Now'}
                        </button>

                        {onReturn && (
                            <button
                                className={styles.returnButton}
                                onClick={onReturn}
                                type="button"
                            >
                                {returnButtonText}
                            </button>
                        )}
                    </div>

                    <p className={styles.subscriptionNote}>
                        Your subscription helps us maintain the platform and continue to reduce food
                        waste while supporting important charitable efforts across the country.
                    </p>
                </div>
            </div>
            <Footer/>
        </div>
    );
};

export default SubscriptionPrompt; 