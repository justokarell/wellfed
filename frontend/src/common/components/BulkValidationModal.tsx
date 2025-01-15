import React, { useState, useCallback } from 'react';
import Modal from 'react-bootstrap/Modal';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import { useTheme } from '@/src/context/ThemeContext';
import { DonationHistory } from '@/src/app/profile/types/DonationHistoryType';
import { validateDonationReceipts } from '@/src/app/profile/services/ValidateDonationReceiptsApi';
import styles from '@/src/styles/BulkValidationModal.module.css';
import { useAuth } from '@/src/context/AuthContext';

interface BulkValidationModalProps {
    show: boolean;
    onHide: () => void;
    selectedDonations: DonationHistory[];
}

const BulkValidationModal: React.FC<BulkValidationModalProps> = ({
    show,
    onHide,
    selectedDonations
}) => {
    const { currentUser } = useAuth();
    const [email, setEmail] = useState('');
    const [selectedUser, setSelectedUser] = useState('');
    const [activeTab, setActiveTab] = useState('user');
    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{
        text: string;
        type: 'success' | 'error' | 'info';
    } | null>(null);
    const { isDarkMode } = useTheme();
    const [isValidEmail, setIsValidEmail] = useState<boolean | null>(null);

    const validateEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newEmail = e.target.value;
        setEmail(newEmail);
        setIsValidEmail(newEmail === '' ? null : validateEmail(newEmail));
    };

    const handleSubmit = useCallback(async () => {
        setIsLoading(true);
        setStatusMessage({ text: 'Sending validation request...', type: 'info' });

        try {
            const payload = {
                donations: selectedDonations,
                recipientEmail: activeTab === 'email' ? email : selectedUser,
                donorEmail: currentUser?.email || '',
                recipientExtId: ''
            };

            const response = await validateDonationReceipts(payload);

            if (response.status === 200) {
                setStatusMessage({ text: 'Verification request sent successfully!', type: 'success' });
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
    }, [activeTab, email, selectedUser, selectedDonations, onHide, currentUser]);

    const isSubmitDisabled = useCallback(() => {
        const noEmailSelected = activeTab === 'email' && !email;
        const noUserSelected = activeTab === 'user' && !selectedUser;
        const invalidEmail = activeTab === 'email' && isValidEmail === false;

        return noEmailSelected || noUserSelected || isLoading || invalidEmail;
    }, [activeTab, email, selectedUser, isLoading, isValidEmail]);

    const onButtonClick = (e: React.MouseEvent) => {
        console.log('Button clicked');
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
                    <Modal.Title>Validate Selected Donations</Modal.Title>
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
                                    <label htmlFor="user">Select User</label>
                                    <input
                                        type="text"
                                        id="user"
                                        className={styles.input}
                                        value={selectedUser}
                                        onChange={(e) => setSelectedUser(e.target.value)}
                                        placeholder="Search for a user"
                                        disabled={isLoading}
                                    />
                                    <p className={styles.note}>
                                        The selected user will be notified to verify the donation.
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
                        {isLoading ? 'Sending...' : 'Send for Validation'}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default BulkValidationModal; 