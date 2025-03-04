import React, { useState, useEffect } from 'react';
import { PaginatedPendingReceipts } from '../services/fetchPendingReceiptsApi';
import styles from '@/src/styles/NonProfitProfile.module.css';
import Pagination from 'react-bootstrap/Pagination';

interface PendingReceiptsProps {
    paginatedData: PaginatedPendingReceipts | null;
    currentPage: number;
    isLoading: boolean;
    error: string | null;
    onPageChange: (page: number) => void;
}

export const PendingReceipts: React.FC<PendingReceiptsProps> = ({
    paginatedData,
    currentPage,
    isLoading,
    error,
    onPageChange
}) => {
    const [isMobile, setIsMobile] = useState(false);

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

    if (isLoading) return <div className={styles.noDataMessage}>Loading pending receipts...</div>;
    if (error) return <div className="text-danger">{error}</div>;
    if (!paginatedData || paginatedData.receipts.length === 0) {
        return <div className={styles.noDataMessage}>No pending receipts found.</div>;
    }

    return (
        <div>
            <div className={styles.sectionHeader}>
                <div className={styles.titleSection}>
                    <h2 className={styles.sectionTitle}>Pending Receipts</h2>
                </div>
            </div>

            {/* Desktop table view */}
            <div className={styles.donationsTableContainer} style={{ display: isMobile ? 'none' : 'block' }}>
                <table className={styles.inventoryTable}>
                    <thead>
                        <tr>
                            <th>Donor</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.receipts.map((receipt) => {
                            return (
                                <tr key={receipt.extId} className={styles.donationRow}>
                                    <td>{receipt.donorName}</td>
                                    <td>{new Date(receipt.donationDate).toLocaleDateString()}</td>
                                    <td>${receipt.totalValue.toFixed(2)}</td>
                                    <td>
                                        <a
                                            href={receipt.receiptUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.donateButton}
                                        >
                                            Validate Receipt
                                        </a>
                                    </td>
                                </tr>
                            );
                        })}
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
            <div className={styles.receiptCardContainer} style={{ display: isMobile ? 'flex' : 'none' }}>
                {paginatedData.receipts.map((receipt) => (
                    <div key={`mobile-${receipt.extId}`} className={styles.receiptCard}>
                        <div className={styles.receiptCardHeader}>
                            <div className={styles.receiptCardDonor}>{receipt.donorName}</div>
                            <div className={styles.receiptCardDate}>
                                {new Date(receipt.donationDate).toLocaleDateString()}
                            </div>
                        </div>
                        <div className={styles.receiptCardAmount}>${receipt.totalValue.toFixed(2)}</div>
                        <a
                            href={receipt.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.receiptCardAction}
                        >
                            Validate Receipt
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