import React, {useState} from 'react';
import Modal from 'react-bootstrap/Modal';
import {useTheme} from '@/src/context/ThemeContext';
import {DonationHistory} from '@/src/app/profile/types/DonationHistoryType';
import {deleteDonationReceipts} from '@/src/app/profile/services/DeleteDonationReceiptsApi';
import styles from '@/src/styles/BulkDeleteModal.module.css';
import {FaChevronDown, FaChevronUp} from 'react-icons/fa';

interface BulkDeleteModalProps {
    show: boolean;
    onHide: () => void;
    selectedDonations: DonationHistory[];
    onSuccess: (donationIds: string[]) => void;
}

const BulkDeleteModal: React.FC<BulkDeleteModalProps> = ({
                                                             show,
                                                             onHide,
                                                             selectedDonations,
                                                             onSuccess
                                                         }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{
        text: string;
        type: 'success' | 'error' | 'info';
    } | null>(null);
    const {isDarkMode} = useTheme();
    const [expandedDonations, setExpandedDonations] = useState<string[]>([]);

    const handleDelete = async () => {
        setIsLoading(true);
        setStatusMessage({text: 'Deleting receipts...', type: 'info'});

        try {
            const payload = {
                donations: selectedDonations
            };

            const response = await deleteDonationReceipts(payload);

            if (response.status === 200) {
                setStatusMessage({text: 'Receipts deleted successfully!', type: 'success'});
                onSuccess(selectedDonations.map(d => d.extId));
                setTimeout(() => onHide(), 1500);
            } else {
                setStatusMessage({
                    text: response.message || 'Failed to delete receipts',
                    type: 'error'
                });
            }
        } catch (error) {
            setStatusMessage({
                text: 'An error occurred while deleting receipts',
                type: 'error'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const toggleExpand = (donationId: string) => {
        setExpandedDonations(prev =>
            prev.includes(donationId)
                ? prev.filter(id => id !== donationId)
                : [...prev, donationId]
        );
    };

    const formatCurrency = (value: string | number) => {
        const numValue = typeof value === 'string' ? parseFloat(value) : value;
        return `$${numValue.toFixed(2)}`;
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
                <Modal.Title>Delete Receipts</Modal.Title>
            </Modal.Header>
            <Modal.Body
                className={isDarkMode ? 'bg-dark text-white' : 'bg-light text-dark'}
            >
                <div className={styles.warningMessage}>
                    <h4>Warning: This action cannot be undone</h4>
                    <p>
                        You are about to
                        delete {selectedDonations.length} receipt{selectedDonations.length !== 1 ? 's' : ''}.
                        This will <strong>permanently</strong> remove the
                        receipt{selectedDonations.length !== 1 ? 's' : ''} from your donation history, as well as the
                        donation history of any non-profits you may have sent this receipt to.
                        <br>
                        </br>
                        <br>
                        </br>
                        Please double check that the receipts below are what you intend to delete.
                    </p>
                </div>

                <div className={styles.selectedDonations}>
                    <h4>Selected Donations:</h4>
                    <div className={styles.donationHeader}>
                        <div className={styles.donationInfo}>
                            <div className={styles.donationDate}>Date</div>
                            <div className={styles.donationEin}>EIN</div>
                            <div className={styles.donationOrg}>Organization</div>
                            <div className={styles.donationTotal}>Total</div>
                        </div>
                        <div className={styles.expandIcon}></div>
                    </div>
                    <div className={styles.donationsContainer}>
                        {selectedDonations.map(donation => (
                            <div key={donation.extId} className={styles.donationCard}>
                                <div
                                    className={styles.donationHeader}
                                    onClick={() => toggleExpand(donation.extId)}
                                >
                                    <div className={styles.donationInfo}>
                                        <div className={styles.donationDate}>
                                            {new Date(donation.donationDate).toLocaleDateString()}
                                        </div>
                                        <div className={styles.donationEin}>
                                            {donation.ein}
                                        </div>
                                        <div className={styles.donationOrg} title={donation.exemptOrgName}>
                                            {donation.exemptOrgName}
                                        </div>
                                        <div className={styles.donationTotal}>
                                            {formatCurrency(donation.totalValue)}
                                        </div>
                                    </div>
                                    <div className={styles.expandIcon}>
                                        {expandedDonations.includes(donation.extId)
                                            ? <FaChevronUp/>
                                            : <FaChevronDown/>
                                        }
                                    </div>
                                </div>

                                {expandedDonations.includes(donation.extId) && (
                                    <div className={styles.lineItems}>
                                        <table className={styles.lineItemsTable}>
                                            <thead>
                                            <tr>
                                                <th>Item</th>
                                                <th>Quantity</th>
                                                <th>Unit Cost</th>
                                                <th>Total</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {donation.donationItems.map((item, index) => (
                                                <tr key={index}>
                                                    <td>{item.itemName}</td>
                                                    <td>{item.quantity}</td>
                                                    <td>{formatCurrency(item.unitCostAtDonation)}</td>
                                                    <td>
                                                        {formatCurrency(
                                                            parseFloat(item.unitCostAtDonation) * item.quantity
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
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
                    className={styles.deleteButton}
                    onClick={handleDelete}
                    disabled={isLoading}
                >
                    {isLoading ? 'Deleting...' : 'Delete'}
                </button>
            </Modal.Footer>
        </Modal>
    );
};

export default BulkDeleteModal; 