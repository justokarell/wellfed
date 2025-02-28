import React, { useState, useEffect } from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import styles from '../styles/Contact.module.css';
import { sendContactMessage } from '@/src/app/profile/services/ContactApi';
import Toast from '@/src/common/components/layout/Toast';

const Contact: React.FC = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading } = useAuth();
    const router = useRouter();
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<{
        message: string;
        type: 'info' | 'success' | 'error';
        isVisible: boolean;
    }>({
        message: '',
        type: 'info',
        isVisible: false
    });

    useEffect(() => {
        if (!authLoading && !currentUser) {
            router.replace('/login');
        }
    }, [currentUser, authLoading, router]);

    // Show loading screen if user is not logged in
    if (authLoading || !currentUser) {
        return (
            <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
                <NavBar />
                <div className={styles.main}>
                    <div className={styles.loading}></div>
                </div>
                <Footer />
            </div>
        );
    }

    const showToast = (message: string, type: 'info' | 'success' | 'error') => {
        setToast({ message, type, isVisible: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, isVisible: false }));
        }, 5000);
    };

    const clearToast = () => {
        setToast(prev => ({ ...prev, isVisible: false }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            showToast('Sending message...', 'info');
            await sendContactMessage(message);
            setMessage('');
            showToast('Message sent successfully!', 'success');
        } catch (error) {
            clearToast();
            console.error('Failed to send message:', error);
            showToast('Failed to send message. Please try again.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <main className={styles.main}>
                <div className={styles.content}>
                    <div className={styles.contactWrapper}>
                        <p className={styles.message}>
                            Any questions for us? Feel free to send us a message and we'll get back to you promptly!
                        </p>
                        
                        <form className={styles.form} onSubmit={handleSubmit}>
                            <div className={styles.formGroup}>
                                <textarea
                                    id="message"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    required
                                    rows={6}
                                    placeholder="Type your message here..."
                                    disabled={isSubmitting}
                                />
                            </div>

                            <button 
                                type="submit" 
                                className={styles.submitButton}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Sending...' : 'Send Message'}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
            <Toast {...toast} />
            <Footer />
        </div>
    );
};

export default Contact; 