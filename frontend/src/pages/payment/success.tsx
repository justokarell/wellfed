import {useEffect, useState} from 'react';
import {useRouter} from 'next/router';
import Link from 'next/link';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import {useTheme} from '@/src/context/ThemeContext';
import styles from '@/src/styles/Payment.module.css';

const PaymentSuccess = () => {
    const {isDarkMode} = useTheme();
    const router = useRouter();
    const {session_id} = router.query;
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Instead of checking authentication, we just check for session_id
        if (session_id) {
            // If we have a session ID, we consider the payment successful
            setLoading(false);
        } else if (router.isReady && !session_id) {
            // Only redirect if router is ready and there's no session_id
            // This prevents redirects during initial page load when query params aren't available yet
            router.replace('/');
        }
    }, [router, session_id]);

    if (loading) {
        return (
            <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
                <NavBar/>
                <main className={styles.main}>
                    <div className={styles.loadingContainer}>
                        <div className={styles.loadingSpinner}></div>
                        <p>Processing your payment...</p>
                    </div>
                </main>
                <Footer/>
            </div>
        );
    }

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar/>
            <main className={styles.main}>
                <div className={styles.successContainer}>
                    <div className={styles.successIcon}>✓</div>
                    <h1 className={styles.title}>Payment Successful!</h1>
                    <p className={styles.message}>
                        You can now access all premium features of WellFed. Start reducing food waste today!
                    </p>
                    <p className={styles.subscriptionNote}>
                        Make sure to check your inbox and click the verification link that was sent to your email
                        from <strong>wellfed-cloud</strong> so that you can access your account
                    </p>
                    <div className={styles.actions}>
                        <Link href="/login" className={styles.button}>
                            My Profile
                        </Link>
                    </div>
                </div>
            </main>
            <Footer/>
        </div>
    );
};

export default PaymentSuccess; 