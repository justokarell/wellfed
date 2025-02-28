import React, { useState } from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import { useTheme } from '../context/ThemeContext';
import styles from '../styles/Contact.module.css';

const Contact: React.FC = () => {
    const { isDarkMode } = useTheme();
    const [message, setMessage] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Frontend only for now
        console.log('Message submitted:', message);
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
                                />
                            </div>

                            <button type="submit" className={styles.submitButton}>
                                Send Message
                            </button>
                        </form>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Contact; 