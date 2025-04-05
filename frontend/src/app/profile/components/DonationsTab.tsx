import React, {useCallback, useEffect, useRef, useState} from 'react';
import DonationVerificationModal from '@/src/common/components/DonationVerificationModal';
import styles from '../../../styles/Profile.module.css';
import {DonationHistory} from '../types/DonationHistoryType';
import {downloadDonationHistory} from '../services/DonationHistoryApi';
import {FaChevronDown, FaShieldAlt, FaTrash} from 'react-icons/fa';
import {useAuth} from '@/src/context/AuthContext';
import BulkValidationModal from '@/src/common/components/BulkValidationModal';
import BulkDeleteModal from '@/src/common/components/BulkDeleteModal';
import {
    CollapsibleStatusLegend,
    getVerificationIcon,
    renderDonationHistoryPagination,
    StatusLegend
} from '../utils/profileUtils';

interface DonationsTabProps {
    donations: DonationHistory[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    totalValue: string;
}

const DonationsTab: React.FC<DonationsTabProps> = ({
    donations = [],
    loading = false,
    error = null,
    currentPage,
    totalPages,
    onPageChange,
    totalValue = '0'
}) => {
    const [expandedRows, setExpandedRows] = useState<string[]>([]);
    const [exporting, setExporting] = useState(false);
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [dateError, setDateError] = useState<string>('');
    const tableContainerRef = useRef<HTMLDivElement>(null);
    const [selectedDonation, setSelectedDonation] = useState<DonationHistory | null>(null);
    const { currentUser } = useAuth();
    const [selectedDonations, setSelectedDonations] = useState<string[]>([]);
    const [showBulkValidationModal, setShowBulkValidationModal] = useState(false);
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [modalKey, setModalKey] = useState(0);
    const [localDonations, setLocalDonations] = useState(donations);
    const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
    const [deleteModalKey, setDeleteModalKey] = useState(0);

    // Reset expansion state when page changes
    useEffect(() => {
        setExpandedRows([]);
    }, [currentPage]);

    // Update localDonations when props donations change
    useEffect(() => {
        setLocalDonations(donations);
    }, [donations]);

    const validateDates = (start: string, end: string): boolean => {
        setDateError('');

        if (start && end) {
            const startDate = new Date(start);
            const endDate = new Date(end);
            const today = new Date();
            today.setHours(23, 59, 59, 999);  // End of today

            if (startDate > endDate) {
                setDateError('Start date cannot be after end date');
                return false;
            }

            if (startDate > today || endDate > today) {
                setDateError('Dates cannot be in the future');
                return false;
            }
        }
        return true;
    };

    const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newStartDate = e.target.value;
        setStartDate(newStartDate);
        if (endDate) {
            validateDates(newStartDate, endDate);
        }
    };

    const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newEndDate = e.target.value;
        setEndDate(newEndDate);
        if (startDate) {
            validateDates(startDate, newEndDate);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            hour12: true
        });
    };

    const formatCurrency = (value: string) => {
        return `$${parseFloat(value).toFixed(2)}`;
    };

    const handleExport = async () => {
        if (startDate || endDate) {
            if (!validateDates(startDate, endDate)) {
                return;
            }
        }

        try {
            setExporting(true);
            const dateRange = {
                ...(startDate && { startDate }),
                ...(endDate && { endDate })
            };
            await downloadDonationHistory(dateRange);
        } catch (err) {
        } finally {
            setExporting(false);
        }
    };

    const handleExpandRow = (extId: string) => {
        setExpandedRows(prev => {
            if (prev.includes(extId)) {
                return prev.filter(id => id !== extId);
            } else {
                return [...prev, extId];
            }
        });
    };

    const handleExpandAll = () => {
        if (expandedRows.length === localDonations.length) {
            setExpandedRows([]);
        } else {
            setExpandedRows(localDonations.map(d => d.extId));
        }
    };

    const handleSelectDonation = (extId: string, checked: boolean) => {
        if (checked) {
            setSelectedDonations([...selectedDonations, extId]);
        } else {
            setSelectedDonations(selectedDonations.filter(id => id !== extId));
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedDonations(localDonations.filter(d => isDeletable(d.verificationStatus)).map(d => d.extId));
        } else {
            setSelectedDonations([]);
        }
    };

    const handleModalClose = useCallback(() => {
        setShowValidationModal(false);
        setModalKey(prev => prev + 1);
    }, []);

    const handleBulkValidationSuccess = useCallback((
        validatedDonationIds: string[], 
        status: 'PENDING_EMAIL' | 'PENDING_NONPROFIT' | 'SELF_VERIFIED'
    ) => {
        setLocalDonations(prevDonations =>
            prevDonations.map(donation =>
                validatedDonationIds.includes(donation.extId)
                    ? { ...donation, verificationStatus: status }
                    : donation
            )
        );
        setSelectedDonations([]); // Clear selections after successful validation
    }, []);

    const handleBulkDeleteSuccess = useCallback((deletedDonationIds: string[]) => {
        setLocalDonations(prevDonations =>
            prevDonations.filter(donation => !deletedDonationIds.includes(donation.extId))
        );
        setSelectedDonations([]);
    }, []);

    const isDeletable = (status: string) => {
        return status === 'UNVERIFIED' ||
            status === 'PENDING_EMAIL' ||
            status === 'PENDING_NONPROFIT';
    };

    const allSelectedDeletable = () => {
        return selectedDonations.length > 0 &&
            selectedDonations.every(id => {
                const donation = localDonations.find(d => d.extId === id);
                return donation && isDeletable(donation.verificationStatus);
            });
    };

    if (error) {
        return <div className={styles.unavailableMessage}>Data Unavailable...Network Error</div>;
    }

    if (donations.length === 0) {
        return (
            <div>
                <h2 className={styles.sectionTitle}>Donation History</h2>
                <p className={styles.emptyMessage}>No donations found.</p>
            </div>
        );
    }

    return (
        <div className={styles.donationsTab}>
            <div className={styles.tabActions}>
                <div className={styles.titleSection}>
                    <h2 className={styles.sectionTitle}>Donation History</h2>
                    <div className={styles.actionButtons}>
                        {selectedDonations.length > 0 && (
                            <>
                                <button
                                    className={styles.bulkValidateButton}
                                    onClick={() => setShowBulkValidationModal(true)}
                                >
                                    Request Validation ({selectedDonations.length})
                                </button>
                                {allSelectedDeletable() && (
                                    <button
                                        className={styles.bulkDeleteButton}
                                        onClick={() => setShowBulkDeleteModal(true)}
                                    >
                                        <FaTrash/> Delete ({selectedDonations.length})
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
                <div className={styles.exportSection}>
                    <div className={styles.dateRangeInputs}>
                        <input
                            type="date"
                            value={startDate}
                            onChange={handleStartDateChange}
                            className={`${styles.dateInput} ${dateError ? styles.dateInputError : ''}`}
                            placeholder="Start Date"
                            max={new Date().toISOString().split('T')[0]}
                        />
                        <input
                            type="date"
                            value={endDate}
                            onChange={handleEndDateChange}
                            className={`${styles.dateInput} ${dateError ? styles.dateInputError : ''}`}
                            placeholder="End Date"
                            max={new Date().toISOString().split('T')[0]}
                        />
                    </div>
                    <button
                        className={styles.exportButton}
                        onClick={handleExport}
                        disabled={exporting || !!dateError}
                    >
                        {exporting ? 'Exporting...' : 'Export All'}
                    </button>
                </div>
            </div>
            <StatusLegend />
            <CollapsibleStatusLegend />
            <div ref={tableContainerRef} className={styles.donationsTableContainer}>
                <div className={styles.tableHeader}>
                    <div className={styles.spinnerContainer}>
                        {loading && <div className={styles.headerSpinner} />}
                    </div>
                </div>
                <table className={styles.inventoryTable}>
                    <thead>
                        <tr>
                            <th className={styles.checkboxCell}>
                                <input
                                    type="checkbox"
                                    checked={selectedDonations.length === donations.filter(d => isDeletable(d.verificationStatus)).length &&
                                        donations.filter(d => isDeletable(d.verificationStatus)).length > 0}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                    disabled={donations.filter(d => isDeletable(d.verificationStatus)).length === 0}
                                />
                            </th>
                            <th className={styles.expandCell}>
                                <FaChevronDown
                                    className={`${styles.expandIcon} ${expandedRows.length === donations.length ? styles.expanded : ''}`}
                                    onClick={handleExpandAll}
                                />
                            </th>
                            <th style={{ width: '250px' }}>Submission Date</th>
                            <th style={{ width: '400px' }}>Organization</th>
                            <th style={{ width: '110px' }}>Total Value</th>
                            <th style={{ width: '100px' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {localDonations.map((donation) => {
                            return (
                                <React.Fragment key={donation.extId}>
                                    <tr
                                        className={`${styles.donationRow} ${expandedRows.includes(donation.extId) ? styles.expanded : ''}`}
                                    >
                                        <td className={styles.checkboxCell}>
                                            <input
                                                type="checkbox"
                                                checked={selectedDonations.includes(donation.extId)}
                                                onChange={(e) => handleSelectDonation(donation.extId, e.target.checked)}
                                                disabled={!isDeletable(donation.verificationStatus)}
                                            />
                                        </td>
                                        <td className={styles.expandCell}>
                                            <button
                                                onClick={() => handleExpandRow(donation.extId)}
                                                className={styles.expandButton}
                                            >
                                                <svg
                                                    className={`${styles.chevron} ${expandedRows.includes(donation.extId) ? styles.chevronUp : ''}`}
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 16 16"
                                                    fill="currentColor"
                                                >
                                                    <path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" />
                                                </svg>
                                            </button>
                                        </td>
                                        <td className={styles.dateCell}>{formatDate(donation.donationDate)}</td>
                                        <td>{donation.exemptOrgName}</td>
                                        <td>{formatCurrency(donation.totalValue)}</td>
                                        <td className={styles.verificationCell}>
                                            {getVerificationIcon(donation.verificationStatus)}
                                        </td>
                                    </tr>
                                    {expandedRows.includes(donation.extId) && (
                                        <tr className={styles.expandedRow}>
                                            <td colSpan={5}>
                                                <div className={styles.expandedContent}>
                                                    <div className={styles.verificationInfo}>
                                                        <div className={styles.donationMetadata}>
                                                            <div className={styles.einInfo}>
                                                                <span className={styles.metadataLabel}>EIN:</span>
                                                                <span className={styles.einValue}>{donation.ein}</span>
                                                            </div>
                                                            <div className={styles.verificationStatus}>
                                                                <FaShieldAlt className={styles.verificationIcon} />
                                                                <span className={styles.metadataLabel}>Status:</span>
                                                                <span>{donation.verificationStatus.replace(/_/g, ' ')}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <table className={styles.nestedTable}>
                                                        <thead>
                                                            <tr>
                                                                <th>Item Name</th>
                                                                <th>Quantity</th>
                                                                <th>Unit Cost</th>
                                                                <th>Total</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {(donation.donationItems || []).map((item, index) => (
                                                                <tr key={index}>
                                                                    <td>{item.itemName}</td>
                                                                    <td>{item.quantity}</td>
                                                                    <td>{formatCurrency(item.unitCostAtDonation)}</td>
                                                                    <td>
                                                                        {formatCurrency(
                                                                            (parseFloat(item.unitCostAtDonation) * item.quantity).toString()
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {totalPages > 1 && (
                <div className={styles.pagination}>
                    <button
                        onClick={() => onPageChange(Math.max(0, currentPage - 1))}
                        disabled={currentPage === 0}
                        className={styles.paginationButton}
                    >
                        Previous
                    </button>
                    {renderDonationHistoryPagination(currentPage, totalPages, onPageChange, styles)}
                    <button
                        onClick={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
                        disabled={currentPage === totalPages - 1}
                        className={styles.paginationButton}
                    >
                        Next
                    </button>
                </div>
            )}
            {selectedDonation && (
                <DonationVerificationModal
                    show={!!selectedDonation}
                    onHide={() => setSelectedDonation(null)}
                    donation={selectedDonation}
                    displayName={currentUser?.displayName || ''}
                />
            )}
            {showBulkValidationModal && (
                <BulkValidationModal
                    key={modalKey}
                    show={showBulkValidationModal}
                    onHide={() => setShowBulkValidationModal(false)}
                    selectedDonations={localDonations.filter(d => selectedDonations.includes(d.extId))}
                    onSuccess={(ids, status) => handleBulkValidationSuccess(ids, status)}
                />
            )}
            {showBulkDeleteModal && (
                <BulkDeleteModal
                    key={deleteModalKey}
                    show={showBulkDeleteModal}
                    onHide={() => setShowBulkDeleteModal(false)}
                    selectedDonations={localDonations.filter(d => selectedDonations.includes(d.extId))}
                    onSuccess={handleBulkDeleteSuccess}
                />
            )}
        </div>
    );
};

export default DonationsTab; 