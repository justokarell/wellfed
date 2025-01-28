import React, { useEffect, useState } from 'react';
import { fetchPendingReceipts, PaginatedPendingReceipts } from '../services/fetchPendingReceiptsApi';
import styles from '@/src/styles/NonProfitProfile.module.css';
import Pagination from 'react-bootstrap/Pagination';

const ITEMS_PER_PAGE = 10;

export const PendingReceipts: React.FC = () => {
    const [paginatedData, setPaginatedData] = useState<PaginatedPendingReceipts | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadReceipts = async () => {
            setIsLoading(true);
            try {
                const data = await fetchPendingReceipts(currentPage, ITEMS_PER_PAGE);
                setPaginatedData(data);
            } catch (err) {
                setError('Failed to load pending receipts');
            } finally {
                setIsLoading(false);
            }
        };

        loadReceipts();
    }, [currentPage]);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    if (isLoading) return <div>Loading pending receipts...</div>;
    if (error) return <div className="text-danger">{error}</div>;
    if (!paginatedData || paginatedData.receipts.length === 0) {
        return <div>No pending receipts found.</div>;
    }

    return (
        <div>
            <div className={styles.sectionHeader}>
                <div className={styles.titleSection}>
                    <h2 className={styles.sectionTitle}>Pending Receipts</h2>
                </div>
            </div>

            <div className={styles.donationsTableContainer}>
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
                            console.log('Receipt:', receipt);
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
                                onClick={() => handlePageChange(0)}
                                disabled={currentPage === 0}
                            />
                            <Pagination.Prev
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 0}
                            />

                            {[...Array(paginatedData.totalPages)].map((_, idx) => (
                                <Pagination.Item
                                    key={idx}
                                    active={idx === currentPage}
                                    onClick={() => handlePageChange(idx)}
                                >
                                    {idx + 1}
                                </Pagination.Item>
                            ))}

                            <Pagination.Next
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === paginatedData.totalPages - 1}
                            />
                            <Pagination.Last
                                onClick={() => handlePageChange(paginatedData.totalPages - 1)}
                                disabled={currentPage === paginatedData.totalPages - 1}
                            />
                        </Pagination>
                    </div>
                )}
            </div>
        </div>
    );
}; 