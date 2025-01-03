import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/Signup.module.css';

// Dynamically import only the auth logic
const LoginHandler = dynamic(() => import('../app/auth/components/LoginHandler'), {
    ssr: false
});

const Login = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading } = useAuth();
    const router = useRouter();
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    useEffect(() => {
        if (!authLoading && currentUser && !isLoggingIn) {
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
                <div className={styles.loginFormContainer}>
                    <h1 className={styles.title}>Welcome Back</h1>
                    <p className={styles.subtitle}>Sign in to continue</p>

                    <LoginHandler formData={formData} setIsLoggingIn={setIsLoggingIn}>
                        {(error, loading, handleSubmit) => (
                            <>
                                {error && (
                                    <div className={styles.error}>
                                        <p>{error}</p>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className={styles.loginForm}>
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

                                    <button
                                        type="submit"
                                        className={styles.button}
                                        disabled={loading}
                                    >
                                        {loading ? 'Logging in...' : 'Log In'}
                                    </button>
                                </form>
                            </>
                        )}
                    </LoginHandler>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Login; 