import { useState } from 'react';
import { useRouter } from 'next/router';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/Signup.module.css';
import { validatePassword } from '../utils/passwordValidation';
import { createBackendUser } from '../services/userApi';
import { createUserWithEmailAndPassword, updateProfile, sendEmailVerification } from 'firebase/auth';
import { auth } from '../config/firebase';

const Signup = () => {
    const { isDarkMode } = useTheme();
    const { signup } = useAuth();
    const router = useRouter();
    const [formData, setFormData] = useState({
        displayName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [verificationSent, setVerificationSent] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        const passwordValidation = validatePassword(formData.password);
        if (!passwordValidation.isValid) {
            setError(passwordValidation.errors.join('\n'));
            setLoading(false);
            return;
        }

        try {
            // 1. Create Firebase user
            const { user } = await createUserWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );

            try {
                // 2. Update Firebase user profile
                if (formData.displayName) {
                    await updateProfile(user, {
                        displayName: formData.displayName
                    });
                }

                // 3. Create backend user
                await createBackendUser({
                    firebaseUid: user.uid,
                    email: user.email,
                    displayName: user.displayName,
                    emailVerified: user.emailVerified
                });

                // 4. Send verification email
                await sendEmailVerification(user);
                setVerificationSent(true);
            } catch (backendError) {
                // If backend creation fails, delete Firebase user
                await user.delete();
                throw new Error('Failed to complete signup. Please try again.');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to create an account');
            console.error(err);
        }

        setLoading(false);
    };

    if (verificationSent) {
        return (
            <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
                <NavBar />
                <main className={styles.main}>
                    <div className={styles.formContainer}>
                        <h1 className={styles.title}>Verify Your Email</h1>
                        <div className={styles.verificationMessage}>
                            <p>A verification email has been sent to <strong>{formData.email}</strong></p>
                            <p>Please check your inbox and click the verification link to complete your registration.</p>
                            <p className={styles.note}>Note: The email might take a few minutes to arrive. Don't forget to check your spam folder.</p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <main className={styles.main}>
                <div className={styles.formContainer}>
                    <h1 className={styles.title}>Create Account</h1>
                    <p className={styles.subtitle}>Join FreeFare to help reduce food waste</p>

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
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Signup; 