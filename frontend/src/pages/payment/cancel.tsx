import {useState, useEffect} from 'react';
import {useRouter} from 'next/router';
import Link from 'next/link';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import {useTheme} from '@/src/context/ThemeContext';
import styles from '@/src/styles/Payment.module.css';

const PaymentCancel = () => {
    const {isDarkMode} = useTheme();
    const router = useRouter();
    const {session_id} = router.query;
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Instead of checking authentication, we just check for session_id
        if (session_id) {
            // If we have a session ID, we consider this a legitimate cancellation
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
                        <p>Processing your request...</p>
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
                <div className={styles.paymentCard}>
                    <div className={styles.iconContainer}>
                        <div className={styles.iconCircle}>×</div>
                    </div>
                    <h1 className={styles.title}>Payment Cancelled</h1>
                    <p className={styles.message}>
                        Your payment process was cancelled. No payment has been processed.
                        If you have any questions or need assistance, please contact our support team.
                    </p>
                    {session_id && (
                        <p className={styles.sessionNote}>
                            <strong>Cancellation reference:</strong> {session_id.toString()}
                        </p>
                    )}
                    <div className={styles.actions}>
                        <Link href="/signup" className={styles.button}>
                            Try Again
                        </Link>
                        <Link href="/" className={styles.secondaryButton}>
                            Return Home
                        </Link>
                    </div>
                </div>
            </main>
            <Footer/>
        </div>
    );
};

export default PaymentCancel;