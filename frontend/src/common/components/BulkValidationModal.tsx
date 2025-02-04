import React, { useState, useCallback } from 'react';
import Modal from 'react-bootstrap/Modal';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import { useTheme } from '@/src/context/ThemeContext';
import { DonationHistory } from '@/src/app/profile/types/DonationHistoryType';
import { validateDonationReceipts } from '@/src/app/profile/services/ValidateDonationReceiptsApi';
import styles from '@/src/styles/BulkValidationModal.module.css';
import { useAuth } from '@/src/context/AuthContext';
import { UserLookupAutocomplete } from './UserLookupAutocomplete';

interface BulkValidationModalProps {
    show: boolean;
    onHide: () => void;
    selectedDonations: DonationHistory[];
    onSuccess: (donationIds: string[], status: 'PENDING_EMAIL' | 'PENDING_NONPROFIT') => void;
}

const BulkValidationModal: React.FC<BulkValidationModalProps> = ({
    show,
    onHide,
    selectedDonations,
    onSuccess
}) => {
    const { currentUser } = useAuth();
    const [email, setEmail] = useState('');
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedUserName, setSelectedUserName] = useState('');
    const [activeTab, setActiveTab] = useState('user');
    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{
        text: string;
        type: 'success' | 'error' | 'info';
    } | null>(null);
    const { isDarkMode } = useTheme();
    const [isValidEmail, setIsValidEmail] = useState<boolean | null>(null);
    const [selectedUserInfo, setSelectedUserInfo] = useState<{
        ein: string;
        name: string;
    } | null>(null);

    const validateEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newEmail = e.target.value;
        setEmail(newEmail);
        setIsValidEmail(newEmail === '' ? null : validateEmail(newEmail));
    };

    const handleUserSelect = useCallback((ein: string, name: string) => {
        setSelectedUserInfo(ein && name ? { ein, name } : null);
    }, []);

    const handleSubmit = useCallback(async () => {
        setIsLoading(true);
        setStatusMessage({ text: 'Sending validation request...', type: 'info' });

        try {
            const payload = {
                donations: selectedDonations,
                recipientEmail: activeTab === 'email' ? email : '',
                donorEmail: currentUser?.email || '',
                recipientEin: activeTab === 'user' ? selectedUserInfo?.ein || '' : ''
            };

            const response = await validateDonationReceipts(payload);

            if (response.status === 200) {
                setStatusMessage({ text: 'Verification request sent successfully!', type: 'success' });
                onSuccess(
                    selectedDonations.map(d => d.extId),
                    activeTab === 'email' ? 'PENDING_EMAIL' : 'PENDING_NONPROFIT'
                );
                setTimeout(() => onHide(), 1500);
            } else {
                setStatusMessage({
                    text: response.message || 'Failed to send verification request',
                    type: 'error'
                });
            }
        } finally {
            setIsLoading(false);
        }
    }, [activeTab, email, selectedUserInfo, selectedDonations, onHide, currentUser, onSuccess]);

    const isSubmitDisabled = useCallback(() => {
        const noEmailSelected = activeTab === 'email' && !email;
        const noUserSelected = activeTab === 'user' && !selectedUserInfo;
        const invalidEmail = activeTab === 'email' && isValidEmail === false;

        return noEmailSelected || noUserSelected || isLoading || invalidEmail;
    }, [activeTab, email, selectedUserInfo, isLoading, isValidEmail]);

    const onButtonClick = (e: React.MouseEvent) => {
        e.preventDefault();
        handleSubmit();
    };

    return (
        <>
            <Modal
                show={show}
                onHide={onHide}
                size="lg"
                centered
                bg={isDarkMode ? 'dark' : 'light'}
                data-bs-theme={isDarkMode ? 'dark' : 'light'}
            >
                <Modal.Header
                    closeButton
                    className={isDarkMode ? 'bg-dark text-white' : 'bg-light text-dark'}
                >
                    <Modal.Title>Request Validation</Modal.Title>
                </Modal.Header>
                <Modal.Body
                    className={isDarkMode ? 'bg-dark text-white' : 'bg-light text-dark'}
                >
                    <Tabs
                        activeKey={activeTab}
                        onSelect={(k) => k && setActiveTab(k)}
                        className={styles.tabs}
                    >
                        <Tab eventKey="user" title="Send to a WellFed User">
                            <div className={styles.tabContent}>
                                <div className={styles.inputGroup}>
                                    <label htmlFor="user">Search and Select User</label>
                                    <UserLookupAutocomplete
                                        onSelect={handleUserSelect}
                                        disabled={isLoading}
                                        variant="bulk"
                                    />
                                    <p className={styles.note}>
                                        The selected user will be notified to verify the donation.
                                        {selectedUserInfo && (
                                            <span className={styles.selectedDetails}>
                                                <span className={styles.detailRow}>
                                                    <span className={styles.detailLabel}>Name:</span>
                                                    <span className={styles.detailValue}>{selectedUserInfo.name}</span>
                                                </span>
                                                <span className={styles.detailRow}>
                                                    <span className={styles.detailLabel}>EIN:</span>
                                                    <span className={styles.detailValue}>{selectedUserInfo.ein}</span>
                                                </span>
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </Tab>
                        <Tab eventKey="email" title="Send Via Email">
                            <div className={styles.tabContent}>
                                <div className={styles.inputGroup}>
                                    <label htmlFor="email">Recipient Email</label>
                                    <input
                                        type="email"
                                        id="email"
                                        className={`${styles.input} ${isValidEmail === false ? styles.invalid :
                                            isValidEmail === true ? styles.valid : ''
                                            }`}
                                        value={email}
                                        onChange={handleEmailChange}
                                        placeholder="Enter recipient's email"
                                        disabled={isLoading}
                                    />
                                    {isValidEmail === false && (
                                        <p className={styles.invalidMessage}>
                                            Please enter a valid email address
                                        </p>
                                    )}
                                    <p className={styles.note}>
                                        The recipient will receive an email with a link to verify the donation.
                                    </p>
                                </div>
                            </div>
                        </Tab>
                    </Tabs>

                    <div className={styles.selectedDonations}>
                        <h4>Selected Donations:</h4>
                        <table className={styles.donationsTable}>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>EIN</th>
                                    <th>Organization</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedDonations.map(donation => (
                                    <tr key={donation.extId}>
                                        <td>{new Date(donation.donationDate).toLocaleDateString()}</td>
                                        <td className={styles.einCell}>{donation.ein}</td>
                                        <td>{donation.exemptOrgName}</td>
                                        <td className={styles.totalCell}>
                                            ${Number(donation.totalValue).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    {statusMessage && (
                        <div
                            className={`${styles.statusMessage} ${styles[statusMessage.type]}`}
                        >
                            {statusMessage.text}
                        </div>
                    )}
                    <button
                        className={styles.cancelButton}
                        onClick={onHide}
                        disabled={isLoading}
                    >
                        Cancel
                    </button>
                    <button
                        className={styles.submitButton}
                        onClick={onButtonClick}
                        disabled={isSubmitDisabled()}
                    >
                        {isLoading ? 'Sending...' : 'Send'}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default BulkValidationModal; 