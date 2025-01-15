import React, { useState, useCallback, useRef } from 'react';
import Modal from 'react-bootstrap/Modal';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import { useTheme } from '@/src/context/ThemeContext';
import { DonationHistory } from '@/src/app/profile/types/DonationHistoryType';
import { validateDonationReceipts } from '@/src/app/profile/services/ValidateDonationReceiptsApi';
import Toast from '@/src/common/components/layout/Toast';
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
    const [toast, setToast] = useState<{
        message: string;
        type: 'success' | 'error' | 'info';
        isVisible: boolean;
    }>({
        message: '',
        type: 'info',
        isVisible: false
    });
    const { isDarkMode } = useTheme();

    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type, isVisible: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, isVisible: false }));
        }, 3000);
    }, []);

    const handleSubmit = useCallback(async () => {
        setIsLoading(true);
        showToast('Sending validation request...', 'info');

        try {
            const payload = {
                donations: selectedDonations,
                recipientEmail: activeTab === 'email' ? email : selectedUser,
                donorEmail: currentUser?.email || '',
                recipientExtId: ''
                // recipientExtId: selectedDonations[0]?.extId?.extId || ''
            };

            await validateDonationReceipts(payload);
            showToast('Verification request sent successfully!', 'success');
            setTimeout(() => onHide(), 1000);
        } catch (error: any) {
            const errorMessage = error instanceof Error
                ? error.message
                : 'Failed to send verification request. Please try again.';
            showToast(errorMessage, 'error');
        } finally {
            setIsLoading(false);
        }
    }, [activeTab, email, selectedUser, selectedDonations, onHide, showToast, currentUser]);

    const isSubmitDisabled = useCallback(() => {
        const noEmailSelected = activeTab === 'email' && !email;
        const noUserSelected = activeTab === 'user' && !selectedUser;
        console.log('Submit button state:', {
            activeTab,
            email,
            selectedUser,
            isLoading,
            isDisabled: noEmailSelected || noUserSelected || isLoading
        });
        return noEmailSelected || noUserSelected || isLoading;
    }, [activeTab, email, selectedUser, isLoading]);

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
                                        className={styles.input}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter recipient's email"
                                        disabled={isLoading}
                                    />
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
            <Toast {...toast} />
        </>
    );
};

export default BulkValidationModal; 