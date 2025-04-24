import React, {useCallback, useEffect, useRef, useState} from 'react';
import Modal from 'react-bootstrap/Modal';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import {useTheme} from '@/src/context/ThemeContext';
import {DonationHistory} from '@/src/app/profile/types/DonationHistoryType';
import {validateDonationReceipts} from '@/src/app/profile/services/ValidateDonationReceiptsApi';
import styles from '@/src/styles/BulkValidationModal.module.css';
import {useAuth} from '@/src/context/AuthContext';
import {UserLookupAutocomplete} from './UserLookupAutocomplete';

interface BulkValidationModalProps {
    show: boolean;
    onHide: () => void;
    selectedDonations: DonationHistory[];
    onSuccess: (donationIds: string[], status: 'PENDING_EMAIL' | 'PENDING_NONPROFIT' | 'SELF_VERIFIED') => void;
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
    const [isAgreementChecked, setIsAgreementChecked] = useState(false);
    const legalDisclaimerRef = useRef<HTMLDivElement>(null);
    const [donationInstructions, setDonationInstructions] = useState('');
    const [ccEmails, setCcEmails] = useState('');
    const [isCcValid, setIsCcValid] = useState<boolean | null>(null);

    // Reset state when modal is opened/closed
    useEffect(() => {
        if (show) {
            // Only reset what needs to be reset when opening
            setStatusMessage(null);
        }
    }, [show]);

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

    const handleTabSelect = (key: string | null) => {
        if (key) {
            setActiveTab(key);
            if (key === 'self' && legalDisclaimerRef.current) {
                setTimeout(() => {
                    legalDisclaimerRef.current?.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                }, 0);
            }
        }
    };

    const validateCcEmails = (emails: string): boolean => {
        if (!emails.trim()) return true; // Empty is valid
        const emailList = emails.split(',').map(e => e.trim());
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailList.every(email => emailRegex.test(email));
    };

    const handleCcEmailsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newCcEmails = e.target.value;
        setCcEmails(newCcEmails);
        setIsCcValid(newCcEmails === '' ? null : validateCcEmails(newCcEmails));
    };

    const handleSubmit = useCallback(async () => {
        setIsLoading(true);
        setStatusMessage({ text: 'Sending validation request...', type: 'info' });

        try {
            const payload = {
                donations: selectedDonations,
                recipientEmail: activeTab === 'email' ? email : '',
                donorEmail: currentUser?.email || '',
                recipientEin: activeTab === 'user' ? selectedUserInfo?.ein || '' : '',
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                donationInstructions: activeTab === 'email' ? donationInstructions : undefined,
                ccEmails: activeTab === 'email' && ccEmails ? 
                    Array.from(new Set(ccEmails.split(',').map(email => email.trim()))) : 
                    []
            };

            // Use different endpoint for self verification
            const endpoint = activeTab === 'self'
                ? 'donation-receipts/self-verify'
                : 'donation-receipts/bulk-validate';

            const response = await validateDonationReceipts(payload, endpoint);

            if (response.status === 200) {
                setStatusMessage({ text: 'Verification request sent successfully!', type: 'success' });
                onSuccess(
                    selectedDonations.map(d => d.extId),
                    activeTab === 'self'
                        ? 'SELF_VERIFIED'
                        : activeTab === 'email' 
                            ? 'PENDING_EMAIL' 
                            : 'PENDING_NONPROFIT'
                );
                // setTimeout(() => onHide(), 1500);
            } else {
                setStatusMessage({
                    text: response.message || 'Failed to send verification request',
                    type: 'error'
                });
            }
        } finally {
            setIsLoading(false);
        }
    }, [activeTab, email, selectedUserInfo, selectedDonations, onHide, currentUser, onSuccess, donationInstructions, ccEmails]);

    const isSubmitDisabled = useCallback(() => {
        const noEmailSelected = activeTab === 'email' && !email;
        const noUserSelected = activeTab === 'user' && !selectedUserInfo;
        const invalidEmail = activeTab === 'email' && isValidEmail === false;
        const invalidCc = activeTab === 'email' && isCcValid === false;
        const selfNotAgreed = activeTab === 'self' && !isAgreementChecked;

        return noEmailSelected || noUserSelected || isLoading || invalidEmail || invalidCc || selfNotAgreed;
    }, [activeTab, email, selectedUserInfo, isLoading, isValidEmail, isCcValid, isAgreementChecked]);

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
                        onSelect={handleTabSelect}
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
                        <Tab eventKey="email" title="Send via Email">
                            <div className={styles.tabContent}>
                                <div className={styles.inputGroup}>
                                    <label htmlFor="email">Recipient Email</label>
                                    <input
                                        type="email"
                                        id="email"
                                        className={`${styles.input} ${isValidEmail === false ? styles.invalid : isValidEmail === true ? styles.valid : ''}`}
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

                                <div className={styles.inputGroup}>
                                    <label htmlFor="ccEmails">CC Recipients (comma-separated)</label>
                                    <input
                                        type="text"
                                        id="ccEmails"
                                        className={`${styles.input} ${isCcValid === false ? styles.invalid : isCcValid === true ? styles.valid : ''}`}
                                        value={ccEmails}
                                        onChange={handleCcEmailsChange}
                                        placeholder="email1@example.com, email2@example.com"
                                        disabled={isLoading}
                                    />
                                    {isCcValid === false && (
                                        <p className={styles.invalidMessage}>
                                            Please enter valid email addresses, separated by commas
                                        </p>
                                    )}
                                    <p className={styles.note}>
                                        Add additional recipients who should be CC'd on the verification email.
                                    </p>
                                </div>

                                <div className={styles.inputGroup}>
                                    <label htmlFor="instructions">Donation Instructions</label>
                                    <textarea
                                        id="instructions"
                                        className={styles.instructionsInput}
                                        value={donationInstructions}
                                        onChange={(e) => setDonationInstructions(e.target.value)}
                                        placeholder="Add any specific instructions or notes about the donation..."
                                        disabled={isLoading}
                                        rows={4}
                                    />
                                    <p className={styles.note}>
                                        These instructions will be included in the verification email.
                                    </p>
                                </div>
                            </div>
                        </Tab>
                        <Tab eventKey="self" title="Self Verify">
                            <div className={styles.tabContent}>
                                <h4 className={styles.selfVerifyHeader}>Self Verification</h4>
                                <div className={styles.disclaimer}>
                                    Warning: If you cannot obtain verification directly from the nonprofit, we HIGHLY recommend the following:
                                    <ol className={styles.warningList}>
                                        <li>Taking a photo of your donation being received by the recipient nonprofit</li>
                                        <li>Storing it locally for proof of donation</li>
                                    </ol>
                                    Please read and agree to the following disclaimer:
                                </div>
                                
                                <div className={styles.legalDisclaimer} ref={legalDisclaimerRef}>
                                    <h5>Self-Verification Legal Disclaimer</h5>
                                    <div className={styles.legalSection}>
                                        <h6>Accuracy of Information</h6>
                                        <p>You certify that all information provided regarding the donation, including the description, quantity, and estimated value of the food items, is accurate and truthful to the best of your knowledge.</p>
                                        <p>You understand that the self-verification process does not constitute verification by the nonprofit recipient or any third party.</p>
                                    </div>
                                    
                                    <div className={styles.legalSection}>
                                        <h6>Limitation of Liability</h6>
                                        <p>The app provider and its affiliates are not responsible or liable for any tax implications, penalties, or disallowances of deductions arising from the use of the self-verification option.</p>
                                        <p>You agree to hold the app provider and its affiliates harmless for any disputes or discrepancies related to the donation or its verification.</p>
                                    </div>
                                    
                                    <div className={styles.legalSection}>
                                        <h6>IRS Compliance</h6>
                                        <p>You acknowledge that self-verification may not fulfill all requirements for claiming tax deductions under federal, state, or local laws. It is your responsibility to ensure compliance with IRS regulations, including obtaining written acknowledgment from the nonprofit for donations of $250 or more.</p>
                                        <p>For donations subject to the Enhanced Tax Deduction for food donations, you are responsible for meeting all necessary documentation and legal requirements.</p>
                                    </div>
                                    
                                    <div className={styles.legalSection}>
                                        <h6>Good Faith Representation</h6>
                                        <p>You represent and warrant that the donation was made to a qualified nonprofit organization and that the food was donated in good faith for use by the nonprofit to care for the ill, needy, or infants, as required by applicable laws.</p>
                                    </div>
                                    
                                    <div className={styles.legalSection}>
                                        <h6>Nonprofit Responsibility</h6>
                                        <p>You understand that the nonprofit organization receiving the donation retains the right to verify or contest the donation details at any time and may choose not to acknowledge or verify the donation.</p>
                                    </div>
                                    
                                    <div className={styles.legalSection}>
                                        <h6>No Guarantee of Tax Deduction</h6>
                                        <p>The app provider does not guarantee that self-verified donations will qualify for tax deductions. It is strongly recommended that you consult with a tax professional regarding the eligibility and substantiation of your donation.</p>
                                    </div>
                                    
                                    <div className={styles.legalSection}>
                                        <h6>Final Acknowledgment</h6>
                                        <p>By proceeding with the self-verification process, you agree that this acknowledgment serves as a personal record for your use and does not replace written acknowledgment from the nonprofit organization, where required by law.</p>
                                    </div>
                                    
                                    <div className={styles.agreementCheckbox}>
                                        <input
                                            type="checkbox"
                                            id="agreement"
                                            checked={isAgreementChecked}
                                            onChange={(e) => setIsAgreementChecked(e.target.checked)}
                                        />
                                        <label htmlFor="agreement">
                                            By clicking "I Agree," you acknowledge that you have read, understood, and accepted the terms and conditions outlined above.
                                        </label>
                                    </div>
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