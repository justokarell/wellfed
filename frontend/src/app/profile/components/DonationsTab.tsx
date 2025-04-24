import React, {useCallback, useEffect, useRef, useState} from 'react';
import styles from '../../../styles/UserProfile.module.css';
import {DonationHistory} from '../types/DonationHistoryType';
import {downloadDonationHistory} from '../services/DonationHistoryApi';
import {useAuth} from '@/src/context/AuthContext';
import {
    CollapsibleStatusLegend,
    DonationsTable,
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
    onCacheInvalidated?: () => void;
}

const DonationsTab: React.FC<DonationsTabProps> = ({
    donations = [],
    loading = false,
    error = null,
    currentPage,
    totalPages,
    onPageChange,
    totalValue = '0',
    onCacheInvalidated
}) => {
    const [expandedRows, setExpandedRows] = useState<string[]>([]);
    const [exporting, setExporting] = useState(false);
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [dateError, setDateError] = useState<string>('');
    const tableContainerRef = useRef<HTMLDivElement>(null);
    const [selectedDonations, setSelectedDonations] = useState<string[]>([]);
    const [localDonations, setLocalDonations] = useState(donations);
    const { currentUser } = useAuth();
    const [selectedDonation, setSelectedDonation] = useState<DonationHistory | null>(null);
    const [showBulkValidationModal, setShowBulkValidationModal] = useState(false);
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [modalKey, setModalKey] = useState(0);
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
        console.log('Bulk validation success, updating state and invalidating cache');
        
        // Notify parent component to invalidate cache first
        if (onCacheInvalidated) {
            console.log('Calling onCacheInvalidated to refresh data');
            onCacheInvalidated();
        }
        
        // Then update the local state
        setLocalDonations(prevDonations =>
            prevDonations.map(donation =>
                validatedDonationIds.includes(donation.extId)
                    ? { ...donation, verificationStatus: status }
                    : donation
            )
        );
        setSelectedDonations([]);
    }, [onCacheInvalidated]);

    const handleBulkDeleteSuccess = useCallback((deletedDonationIds: string[]) => {
        console.log('Bulk delete success, updating state and invalidating cache');
        
        // Notify parent component to invalidate cache first
        if (onCacheInvalidated) {
            console.log('Calling onCacheInvalidated to refresh data');
            onCacheInvalidated();
        }
        
        // Then update the local state
        setLocalDonations(prevDonations =>
            prevDonations.filter(donation => !deletedDonationIds.includes(donation.extId))
        );
        setSelectedDonations([]);
    }, [onCacheInvalidated]);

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
                <p className={styles.emptyMessage}>No donations found. Create a donation to track it here!</p>
            </div>
        );
    }

    return (
        <div>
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
            
            {/* Only show on mobile */}
            <div className={styles.forProfitMobileOnlyLegend}>
                <StatusLegend />
                <CollapsibleStatusLegend />
            </div>

            {loading ? (
                <div className={styles.loading}>
                    <div className={styles.spinner}></div>
                </div>
            ) : (
                <DonationsTable
                    donations={localDonations}
                    loading={false}
                    error={error}
                    selectedDonations={selectedDonations}
                    expandedRows={expandedRows}
                    onSelectDonation={handleSelectDonation}
                    onExpandRow={handleExpandRow}
                    onSelectAll={handleSelectAll}
                    onExpandAll={handleExpandAll}
                    isDeletable={isDeletable}
                    showActions={true}
                    onBulkValidationSuccess={handleBulkValidationSuccess}
                    onBulkDeleteSuccess={handleBulkDeleteSuccess}
                />
            )}
            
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
        </div>
    );
};

export default DonationsTab; 