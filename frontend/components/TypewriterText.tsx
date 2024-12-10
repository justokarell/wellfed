import React, { useState, useEffect } from 'react';
import darkStyles from '../styles/homepage.module.css';
import lightStyles from '../styles/LightTheme.module.css';
import { useTheme } from '../context/ThemeContext';

interface TypewriterTextProps {
    phrases: string[];
    typingSpeed?: number;
    deletingSpeed?: number;
    delayBeforeDelete?: number;
    delayBeforeRestart?: number;
}

const TypewriterText: React.FC<TypewriterTextProps> = ({
    phrases,
    typingSpeed = 50,
    deletingSpeed = 30,
    delayBeforeDelete = 1000,
    delayBeforeRestart = 500
}) => {
    const [displayText, setDisplayText] = useState('');
    const [isTyping, setIsTyping] = useState(true);
    const [phraseIndex, setPhraseIndex] = useState(0);
    const { isDarkMode } = useTheme();
    const styles = isDarkMode ? darkStyles : lightStyles;

    useEffect(() => {
        let timeout: NodeJS.Timeout;
        const currentPhrase = phrases[phraseIndex];

        if (isTyping) {
            if (displayText.length < currentPhrase.length) {
                timeout = setTimeout(() => {
                    setDisplayText(currentPhrase.slice(0, displayText.length + 1));
                }, typingSpeed);
            } else {
                timeout = setTimeout(() => {
                    setIsTyping(false);
                }, delayBeforeDelete);
            }
        } else {
            if (displayText.length > 0) {
                timeout = setTimeout(() => {
                    setDisplayText(currentPhrase.slice(0, displayText.length - 1));
                }, deletingSpeed);
            } else {
                timeout = setTimeout(() => {
                    setIsTyping(true);
                    setPhraseIndex((prevIndex) => (prevIndex + 1) % phrases.length);
                }, delayBeforeRestart);
            }
        }

        return () => clearTimeout(timeout);
    }, [displayText, isTyping, phraseIndex, phrases, typingSpeed, deletingSpeed, delayBeforeDelete, delayBeforeRestart]);

    return (
        <div style={{ height: '2em', display: 'flex', alignItems: 'center' }}>
            <p className={styles.typewriterText}>{displayText}</p>
        </div>
    );
};

export default TypewriterText; 