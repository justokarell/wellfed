import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/Signup.module.css';

// Dynamically import only the auth logic
const SignupHandler = dynamic(() => import('../components/SignupHandler'), {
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
        confirmPassword: ''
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
                    <p className={styles.subtitle}>Join FreeFare to help reduce food waste</p>

                    <SignupHandler formData={formData}>
                        {(error, loading, verificationSent, handleSubmit) => {
                            if (verificationSent) {
                                return (
                                    <div className={styles.verificationMessage}>
                                        <p>A verification email has been sent to <strong>{formData.email}</strong></p>
                                        <p>Please check your inbox and click the verification link to complete your registration.</p>
                                        <p className={styles.note}>Note: The email might take a few minutes to arrive. Don't forget to check your spam folder.</p>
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

                                        <button
                                            type="submit"
                                            className={styles.button}
                                            disabled={loading}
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