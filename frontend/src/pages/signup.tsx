import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/Signup.module.css';

// Dynamically import only the auth logic
const SignupHandler = dynamic(() => import('../app/auth/components/SignupHandler'), {
    ssr: false
});

const Signup = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading } = useAuth();
    const router = useRouter();
    const [formData, setFormData] = useState({
        displayName: '',
        email: '',
        password: '',
        confirmPassword: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        ein: ''
    });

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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <main className={styles.main}>
                <div className={styles.formContainer}>
                    <h1 className={styles.title}>Create Account</h1>
                    <p className={styles.subtitle}>Join WellFed to help reduce food waste</p>

                    <SignupHandler formData={formData}>
                        {(error, loading, verificationSent, handleSubmit, handleCheckout, checkoutLoading) => {
                            if (verificationSent) {
                                return (
                                    <div className={styles.verificationMessage}>
                                        <p>A verification email from <strong>wellfed-cloud</strong> has been sent to <strong>{formData.email}</strong></p>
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
                                <>
                                    {error && (
                                        <div className={styles.error}>
                                            {error.split('\n').map((err, index) => (
                                                <p key={index}>{err}</p>
                                            ))}
                                        </div>
                                    )}

                                    <form onSubmit={handleSubmit} className={styles.form}>
                                        <div className={styles.formSection}>
                                            <h2>Personal Information</h2>
                                            <div className={styles.inputGroup}>
                                                <label htmlFor="displayName">Display Name</label>
                                                <input
                                                    type="text"
                                                    id="displayName"
                                                    name="displayName"
                                                    value={formData.displayName}
                                                    onChange={handleChange}
                                                    required
                                                    className={styles.input}
                                                    placeholder="How should we call you?"
                                                />
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label htmlFor="email">Email</label>
                                                <input
                                                    type="email"
                                                    id="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    required
                                                    className={styles.input}
                                                />
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label htmlFor="password">Password</label>
                                                <input
                                                    type="password"
                                                    id="password"
                                                    name="password"
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                    required
                                                    className={styles.input}
                                                />
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label htmlFor="confirmPassword">Confirm Password</label>
                                                <input
                                                    type="password"
                                                    id="confirmPassword"
                                                    name="confirmPassword"
                                                    value={formData.confirmPassword}
                                                    onChange={handleChange}
                                                    required
                                                    className={styles.input}
                                                />
                                            </div>
                                        </div>

                                        <div className={styles.formSection}>
                                            <h2>Address Information</h2>
                                            <div className={styles.inputGroup}>
                                                <label htmlFor="street">Street Address</label>
                                                <input
                                                    type="text"
                                                    id="street"
                                                    name="street"
                                                    value={formData.street}
                                                    onChange={handleChange}
                                                    required
                                                    className={styles.input}
                                                    placeholder="1234 Main St"
                                                />
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label htmlFor="city">City</label>
                                                <input
                                                    type="text"
                                                    id="city"
                                                    name="city"
                                                    value={formData.city}
                                                    onChange={handleChange}
                                                    required
                                                    className={styles.input}
                                                />
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label htmlFor="state">State</label>
                                                <input
                                                    type="text"
                                                    id="state"
                                                    name="state"
                                                    value={formData.state}
                                                    onChange={handleChange}
                                                    required
                                                    className={styles.input}
                                                    placeholder="e.g. CA"
                                                />
                                            </div>

                                            <div className={styles.inputGroup}>
                                                <label htmlFor="zip">ZIP Code</label>
                                                <input
                                                    type="text"
                                                    id="zip"
                                                    name="zip"
                                                    value={formData.zip}
                                                    onChange={handleChange}
                                                    required
                                                    className={styles.input}
                                                    pattern="[0-9]{5}"
                                                    title="Five digit zip code"
                                                />
                                            </div>
                                        </div>

                                        {/* Add the new Non-Profit section here */}
                                        <div className={styles.formSection}>
                                            <h2>Signing up as a Non-Profit?</h2>
                                            {/* <p className={styles.subtitle}>Signing up as a Non-Profit?</p> */}
                                            <p className={styles.subtitle}>Enter your EIN below without dashes and we'll get you verified ASAP</p>
                                            <div className={styles.inputGroup}>
                                                <label htmlFor="ein">EIN</label>
                                                <input
                                                    type="text"
                                                    id="ein"
                                                    name="ein"
                                                    value={formData.ein}
                                                    onChange={handleChange}
                                                    className={styles.input}
                                                    placeholder="XXXXXXXXX"
                                                    pattern="\d{9}"
                                                />
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            className={styles.button}
                                            disabled={loading}
                                            style={{ width: '100%' }}
                                        >
                                            {loading ? 'Creating Account...' : 'Sign Up'}
                                        </button>
                                    </form>
                                </>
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