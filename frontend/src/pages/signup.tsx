import {useEffect} from 'react';
import {useRouter} from 'next/router';
import dynamic from 'next/dynamic';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import {useTheme} from '../context/ThemeContext';
import {useAuth} from '../context/AuthContext';
import styles from '../styles/Signup.module.css';

// Dynamically import components
const SignupHandler = dynamic(() => import('../app/auth/components/SignupHandler'), {
    ssr: false
});

const SignupSteps = dynamic(() => import('../app/auth/components/SignupSteps'), {
    ssr: false
});

const Signup = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && currentUser) {
            router.replace('/');
        }
    }, [currentUser, router, authLoading]);

    if (authLoading || currentUser) {
        return (
            <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`} />
        );
    }

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <main className={styles.main}>
                <div className={styles.formContainer}>
                    <h1 className={styles.title}>Create Account</h1>
                    <p className={styles.subtitle}>Join WellFed to help reduce food waste</p>

                    <SignupHandler>
                        {(error, loading, verificationSent, handleSubmit, handleCheckout, checkoutLoading, resetError) => {
                            if (verificationSent) {
                                return (
                                    <div className={styles.verificationMessage}>
                                        <p>A verification email from <strong>wellfed-cloud</strong> has been sent to
                                            your email</p>
                                        <p>Please check your inbox and click the verification link to complete your registration.</p>
                                        <p className={styles.note}>Note: The email might take a few minutes to arrive. Don't forget to check your spam folder.</p>

                                        <div className={styles.checkoutButtonContainer}>
                                            <button
                                                onClick={handleCheckout}
                                                className={styles.checkoutButton}
                                                disabled={checkoutLoading}
                                            >
                                                {checkoutLoading ? 'Preparing Checkout...' : 'Proceed to Checkout'}
                                            </button>
                                            <p className={styles.checkoutNote}>
                                                Click the button above to complete your subscription setup and gain full
                                                access to WellFed.
                                            </p>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <SignupSteps
                                    onSubmit={handleSubmit}
                                    error={error}
                                    loading={loading}
                                    resetError={resetError}
                                />
                            );
                        }}
                    </SignupHandler>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Signup; 