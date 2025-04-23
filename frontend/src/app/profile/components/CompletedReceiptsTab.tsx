import React, {useEffect, useState} from 'react';
import {PaginatedPendingReceipts} from '../services/fetchPendingReceiptsApi';
import styles from '@/src/styles/UserProfile.module.css';
import Pagination from 'react-bootstrap/Pagination';
import {downloadDonationHistory} from '@/src/app/profile/services/DonationHistoryApi';

interface CompletedReceiptsProps {
    paginatedData: PaginatedPendingReceipts | null;
    currentPage: number;
    isLoading: boolean;
    error: string | null;
    onPageChange: (page: number) => void;
}

export const CompletedReceiptsTab: React.FC<CompletedReceiptsProps> = ({
    paginatedData,
    currentPage,
    isLoading,
    error,
    onPageChange
}) => {
    const [isMobile, setIsMobile] = useState(false);
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [dateError, setDateError] = useState<string>('');
    const [exporting, setExporting] = useState(false);

    // Check if we're on mobile
    useEffect(() => {
        const checkIfMobile = () => {
            setIsMobile(window.innerWidth <= 768);
        };
        
        // Initial check
        checkIfMobile();
        
        // Add event listener for window resize
        window.addEventListener('resize', checkIfMobile);
        
        // Cleanup
        return () => window.removeEventListener('resize', checkIfMobile);
    }, []);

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

    const handleExport = async () => {
        if (startDate || endDate) {
            if (!validateDates(startDate, endDate)) {
                return;
            }
        }

        try {
            setExporting(true);
            const dateRange = {
                ...(startDate && {startDate}),
                ...(endDate && {endDate})
            };
            await downloadDonationHistory(dateRange);
        } catch (err) {
            console.error('Export failed:', err);
        } finally {
            setExporting(false);
        }
    };

    if (isLoading) return <div className={styles.nonProfitNoDataMessage}>Loading completed receipts...</div>;
    if (error) return <div className="text-danger">{error}</div>;
    if (!paginatedData || paginatedData.receipts.length === 0) {
        return <div className={styles.nonProfitNoDataMessage}>No completed receipts found.</div>;
    }

    return (
        <div>
            <div className={styles.sectionHeader}>
                <div className={styles.titleSection}>
                    <h2 className={styles.sectionTitle}>Completed Receipts</h2>
                </div>
                <div className={styles.exportSection}>
                    <div className={styles.nonProfitDateRangeInputs}>
                        <input
                            type="date"
                            value={startDate}
                            onChange={handleStartDateChange}
                            className={`${styles.nonProfitDateInput} ${dateError ? styles.nonProfitDateInputError : ''}`}
                            placeholder="Start Date"
                            max={new Date().toISOString().split('T')[0]}
                        />
                        <input
                            type="date"
                            value={endDate}
                            onChange={handleEndDateChange}
                            className={`${styles.nonProfitDateInput} ${dateError ? styles.nonProfitDateInputError : ''}`}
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

            {dateError && <div className={styles.nonProfitDateErrorMessage}>{dateError}</div>}

            {/* Desktop table view */}
            <div className={styles.donationsTableContainer} style={{ display: isMobile ? 'none' : 'block' }}>
                <table className={styles.nonProfitReceiptTable}>
                    <thead>
                        <tr>
                            <th>Donor</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.receipts.map((receipt) => (
                            <tr key={receipt.extId}>
                                <td>{receipt.donorName}</td>
                                <td>{new Date(receipt.donationDate).toLocaleDateString()}</td>
                                <td>${receipt.totalValue.toFixed(2)}</td>
                                <td>
                                    <a
                                        href={receipt.receiptUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.forProfitDonateButton}
                                    >
                                        View PDF
                                    </a>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {paginatedData.totalPages > 1 && (
                    <div className={styles.pagination}>
                        <Pagination>
                            <Pagination.First
                                onClick={() => onPageChange(0)}
                                disabled={currentPage === 0}
                            />
                            <Pagination.Prev
                                onClick={() => onPageChange(currentPage - 1)}
                                disabled={currentPage === 0}
                            />

                            {[...Array(paginatedData.totalPages)].map((_, idx) => (
                                <Pagination.Item
                                    key={idx}
                                    active={idx === currentPage}
                                    onClick={() => onPageChange(idx)}
                                >
                                    {idx + 1}
                                </Pagination.Item>
                            ))}

                            <Pagination.Next
                                onClick={() => onPageChange(currentPage + 1)}
                                disabled={currentPage === paginatedData.totalPages - 1}
                            />
                            <Pagination.Last
                                onClick={() => onPageChange(paginatedData.totalPages - 1)}
                                disabled={currentPage === paginatedData.totalPages - 1}
                            />
                        </Pagination>
                    </div>
                )}
            </div>

            {/* Mobile card view */}
            <div className={styles.nonProfitReceiptCardContainer} style={{display: isMobile ? 'flex' : 'none'}}>
                {paginatedData.receipts.map((receipt) => (
                    <div key={`mobile-${receipt.extId}`} className={styles.nonProfitReceiptCard}>
                        <div className={styles.nonProfitReceiptCardHeader}>
                            <div className={styles.nonProfitReceiptCardDonor}>{receipt.donorName}</div>
                            <div className={styles.nonProfitReceiptCardDate}>
                                {new Date(receipt.donationDate).toLocaleDateString()}
                            </div>
                        </div>
                        <div className={styles.nonProfitReceiptCardAmount}>${receipt.totalValue.toFixed(2)}</div>
                        <a
                            href={receipt.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.nonProfitReceiptCardAction}
                        >
                            View PDF
                        </a>
                    </div>
                ))}
                
                {/* Pagination for mobile */}
                {paginatedData.totalPages > 1 && (
                    <div className={styles.pagination}>
                        <Pagination>
                            <Pagination.Prev
                                onClick={() => onPageChange(currentPage - 1)}
                                disabled={currentPage === 0}
                            />
                            <Pagination.Item active>{currentPage + 1}</Pagination.Item>
                            <Pagination.Next
                                onClick={() => onPageChange(currentPage + 1)}
                                disabled={currentPage === paginatedData.totalPages - 1}
                            />
                        </Pagination>
                    </div>
                )}
            </div>
        </div>
    );
}; 