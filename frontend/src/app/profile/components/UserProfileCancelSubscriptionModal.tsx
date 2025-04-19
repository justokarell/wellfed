import React, {useState} from 'react';
import styles from '@/src/styles/UserProfile.module.css';
import {cancelSubscription} from '@/src/app/stripe/services/cancelSubscriptionApi';

interface UserProfileCancelSubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

const UserProfileCancelSubscriptionModal: React.FC<UserProfileCancelSubscriptionModalProps> = ({
                                                                                                   isOpen,
                                                                                                   onClose,
                                                                                                   onSuccess
                                                                                               }) => {
    const [isCancelling, setIsCancelling] = useState(false);
    const [cancelResult, setCancelResult] = useState<{ success: boolean; message: string } | null>(null);

    if (!isOpen) return null;

    const handleCancelSubscription = async () => {
        setIsCancelling(true);
        try {
            const message = await cancelSubscription();
            setCancelResult({success: true, message});
            if (onSuccess) {
                onSuccess(message);
            }
        } catch (error) {
            console.error('Error canceling subscription:', error);
            const errorMessage = error instanceof Error ? error.message : 'Failed to cancel subscription. Please try again later.';
            setCancelResult({success: false, message: errorMessage});
        } finally {
            setIsCancelling(false);
        }
    };

    const handleClose = () => {
        setCancelResult(null);
        onClose();
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modal}>
                <div className={styles.modalHeader}>
                    <h3>{cancelResult ? 'Subscription Status' : 'Cancel Subscription'}</h3>
                    <button
                        className={styles.modalCloseButton}
                        onClick={handleClose}
                    >
                        ×
                    </button>
                </div>

                {cancelResult ? (
                    <div className={styles.modalContent}>
                        <div className={cancelResult.success ? styles.successMessage : styles.errorMessage}>
                            {cancelResult.success && (
                                <div className={styles.successIcon}>✓</div>
                            )}
                            {!cancelResult.success && (
                                <div className={styles.errorIcon}>✗</div>
                            )}
                            <p>{cancelResult.message}</p>
                        </div>
                        <div className={styles.modalFooter}>
                            <button
                                className={styles.modalCloseButtonFull}
                                onClick={handleClose}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className={styles.modalContent}>
                            <p>Your subscription will remain active until the end of your current billing period.</p>
                            <p>Are you sure you want to cancel?</p>
                        </div>
                        <div className={styles.modalFooter}>
                            <button
                                className={styles.modalCancelButton}
                                onClick={handleClose}
                                disabled={isCancelling}
                            >
                                No, Keep My Subscription
                            </button>
                            <button
                                className={styles.modalConfirmButton}
                                onClick={handleCancelSubscription}
                                disabled={isCancelling}
                            >
                                {isCancelling ? 'Cancelling...' : 'Yes, Cancel Subscription'}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default UserProfileCancelSubscriptionModal; 