import { useEffect } from 'react';
import styles from '../../../styles/Toast.module.css';

interface ToastProps {
    message: string;
    type?: 'info' | 'success' | 'error';
    isVisible: boolean;
}

const Toast = ({ message, type = 'info', isVisible }: ToastProps) => {
    return (
        <div className={`${styles.toast} ${styles[type]} ${isVisible ? styles.visible : ''}`}>
            <p>{message}</p>
        </div>
    );
};

export default Toast; 