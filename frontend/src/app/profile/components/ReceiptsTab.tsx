import React, { useEffect, useState } from 'react';
import styles from '@/src/styles/NonProfitProfile.module.css';
import { useAuth } from '@/src/context/AuthContext';
import { BusinessStatus } from '@/src/types/BusinessStatus';
import { fetchPendingReceipts, PaginatedPendingReceipts } from '@/src/app/nonprofit-profile/services/fetchPendingReceiptsApi';

const ReceiptsTab: React.FC = () => {
    const { businessStatus } = useAuth();
    const isVerified = businessStatus === BusinessStatus.NON_PROFIT_VERIFIED;
    const [paginatedData, setPaginatedData] = useState<PaginatedPendingReceipts | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);

    useEffect(() => {
        const loadReceipts = async () => {
            if (!isVerified) return;

            setIsLoading(true);
            try {
                const data = await fetchPendingReceipts(currentPage, 10);
                setPaginatedData(data);
            } catch (err) {
                console.error('Error loading receipts:', err);
                setError('Failed to load receipts');
            } finally {
                setIsLoading(false);
            }
        };

        loadReceipts();
    }, [isVerified, currentPage]);

    const renderPagination = () => {
        if (!paginatedData) return null;

        const pages = [];
        const maxVisiblePages = 5;
        let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(paginatedData.totalPages - 1, startPage + maxVisiblePages - 1);

        // Adjust startPage if we're near the end
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(0, endPage - maxVisiblePages + 1);
        }

        // Add first page
        if (startPage > 0) {
            pages.push(
                <button
                    key="0"
                    onClick={() => setCurrentPage(0)}
                    className={styles.paginationButton}
                >
                    1
                </button>
            );
            if (startPage > 1) pages.push(<span key="ellipsis1">...</span>);
        }

        // Add visible pages
        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => setCurrentPage(i)}
                    className={`${styles.paginationButton} ${currentPage === i ? styles.active : ''}`}
                >
                    {i + 1}
                </button>
            );
        }

        // Add last page
        if (endPage < paginatedData.totalPages - 1) {
            if (endPage < paginatedData.totalPages - 2) pages.push(<span key="ellipsis2">...</span>);
            pages.push(
                <button
                    key={paginatedData.totalPages - 1}
                    onClick={() => setCurrentPage(paginatedData.totalPages - 1)}
                    className={styles.paginationButton}
                >
                    {paginatedData.totalPages}
                </button>
            );
        }

        return pages;
    };

    if (!isVerified) {
        return (
            <div className={styles.overviewTab}>
                <h2>Receipts</h2>
                <p>Your donation receipts will be available here once your non-profit status is verified.</p>
            </div>
        );
    }

    if (!paginatedData) {
        return (
            <div>
                <div className={styles.sectionHeader}>
                    <div className={styles.titleSection}>
                        <h2 className={styles.sectionTitle}>Pending Receipts</h2>
                    </div>
                </div>
                <div className={styles.donationsTableContainer}>
                    <div className={styles.loading}>Loading receipts...</div>
                </div>
            </div>
        );
    }

    if (paginatedData.receipts.length === 0) {
        return <div className={styles.emptyMessage}>No receipts found.</div>;
    }

    return (
        <div>
            <div className={styles.sectionHeader}>
                <div className={styles.titleSection}>
                    <h2 className={styles.sectionTitle}>Pending Receipts</h2>
                </div>
            </div>
            <div className={styles.donationsTableContainer}>
                {paginatedData && (
                    <table className={styles.inventoryTable}>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Donor</th>
                                <th>Total Value</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedData.receipts.map(receipt => (
                                <tr key={receipt.extId} className={styles.donationRow}>
                                    <td>{new Date(receipt.donationDate).toLocaleDateString()}</td>
                                    <td>{receipt.donorName}</td>
                                    <td>${receipt.totalValue.toFixed(2)}</td>
                                    <td>
                                        <a
                                            href={receipt.receiptFormUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.donateButton}
                                        >
                                            Validate Receipt
                                        </a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            {paginatedData && paginatedData.totalPages > 1 && (
                <div className={styles.pagination}>
                    <button
                        onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                        disabled={currentPage === 0}
                        className={styles.paginationButton}
                    >
                        Previous
                    </button>
                    {renderPagination()}
                    <button
                        onClick={() => setCurrentPage(Math.min(paginatedData.totalPages - 1, currentPage + 1))}
                        disabled={currentPage === paginatedData.totalPages - 1}
                        className={styles.paginationButton}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default ReceiptsTab; 