import React, { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import { useTheme } from '@/src/context/ThemeContext';
import { DonationHistory } from '@/src/app/profile/types/DonationHistoryType';
import styles from '@/src/styles/BulkValidationModal.module.css';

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
    const [email, setEmail] = useState('');
    const [selectedUser, setSelectedUser] = useState('');
    const [activeTab, setActiveTab] = useState('email');
    const { isDarkMode } = useTheme();

    const handleSubmit = async () => {
        // TODO: Implement submission logic
        onHide();
    };

    return (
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
                    <Tab eventKey="email" title="Send via Email">
                        <div className={styles.tabContent}>
                            <div className={styles.inputGroup}>
                                <label>Recipient Email:</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter recipient's email"
                                    className={styles.input}
                                />
                            </div>
                            <div className={styles.note}>
                                The recipient will receive an email with links to verify each donation.
                            </div>
                        </div>
                    </Tab>
                    <Tab eventKey="user" title="Send to FreeFare User">
                        <div className={styles.tabContent}>
                            <div className={styles.inputGroup}>
                                <label>Select Organization:</label>
                                <select
                                    value={selectedUser}
                                    onChange={(e) => setSelectedUser(e.target.value)}
                                    className={styles.input}
                                >
                                    <option value="">Select an organization...</option>
                                    {/* TODO: Add organization options */}
                                </select>
                            </div>
                            <div className={styles.note}>
                                The selected donations will appear in the organization's dashboard for verification.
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
                <button className={styles.cancelButton} onClick={onHide}>
                    Cancel
                </button>
                <button
                    className={styles.submitButton}
                    onClick={handleSubmit}
                    disabled={!email && !selectedUser}
                >
                    Send for Validation
                </button>
            </Modal.Footer>
        </Modal>
    );
};

export default BulkValidationModal; 