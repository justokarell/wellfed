import React, { useEffect, useState } from 'react';
import { fetchPendingReceipts, PendingReceipt, PaginatedPendingReceipts } from '../services/fetchPendingReceiptsApi';
import styles from '@/src/styles/PendingReceipts.module.css';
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
                console.log('Starting to fetch receipts for page:', currentPage);
                const data = await fetchPendingReceipts(currentPage, ITEMS_PER_PAGE);
                console.log('Successfully received data:', data);
                console.log('Number of receipts:', data.receipts.length);
                console.log('First receipt:', data.receipts[0]);
                setPaginatedData(data);
            } catch (err) {
                console.error('Error loading receipts:', err);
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
        <div className={styles.container}>
            <h3>Pending Receipts</h3>
            <div className={styles.receiptsList}>
                {paginatedData.receipts.map((receipt) => (
                    <div key={receipt.extId} className={styles.receiptCard}>
                        <div className={styles.receiptHeader}>
                            <span className={styles.donorName}>{receipt.donorName}</span>
                            <span className={styles.date}>
                                {new Date(receipt.donationDate).toLocaleDateString()}
                            </span>
                        </div>
                        <div className={styles.receiptBody}>
                            <div className={styles.amount}>
                                ${receipt.totalValue.toFixed(2)}
                            </div>
                            <a
                                href={receipt.receiptFormUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.viewButton}
                            >
                                View Receipt
                            </a>
                        </div>
                    </div>
                ))}
            </div>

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
    );
}; 