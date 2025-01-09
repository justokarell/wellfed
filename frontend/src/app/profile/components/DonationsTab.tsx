import React, { useState } from 'react';
import styles from '../../../styles/Profile.module.css';
import { DonationHistory } from '../types/DonationHistoryType';
import { DonationItem } from '../types/DonationItemType';
import { downloadDonationHistory } from '../services/DonationHistoryApi';

interface DonationsTabProps {
    donations: DonationHistory[];
    loading: boolean;
    error: string | null;
    hasMore: boolean;
    onLoadMore: () => void;
    loadingMore: boolean;
}

const DonationsTab: React.FC<DonationsTabProps> = ({
    donations = [],
    loading = false,
    error = null,
    hasMore = false,
    onLoadMore,
    loadingMore = false
}) => {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [exporting, setExporting] = useState(false);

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

    const handleRowClick = (donationId: string) => {
        setExpandedRow(expandedRow === donationId ? null : donationId);
    };

    const handleExport = async () => {
        try {
            setExporting(true);
            await downloadDonationHistory();
        } catch (err) {
            console.error('Failed to export donation history:', err);
        } finally {
            setExporting(false);
        }
    };

    if (loading) {
        return <div className={styles.loading}>Loading donation history...</div>;
    }

    if (error) {
        return <div className={styles.error}>{error}</div>;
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
        <div>
            <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Donation History</h2>
                <div className={styles.tableActions}>
                    <button
                        className={styles.exportButton}
                        onClick={handleExport}
                        disabled={exporting}
                    >
                        {exporting ? 'Exporting...' : 'Export All'}
                    </button>
                </div>
            </div>
            <div className={styles.tableContainer}>
                <table className={styles.inventoryTable}>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Organization</th>
                            <th>Total Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        {donations.map((donation) => (
                            <React.Fragment key={donation.extId}>
                                <tr
                                    onClick={() => handleRowClick(donation.extId)}
                                    className={`${styles.donationRow} ${expandedRow === donation.extId ? styles.expanded : ''}`}
                                >
                                    <td>{formatDate(donation.donationDate)}</td>
                                    <td>{donation.exemptOrgName}</td>
                                    <td>{formatCurrency(donation.totalValue)}</td>
                                </tr>
                                {expandedRow === donation.extId && (
                                    <tr className={styles.expandedRow}>
                                        <td colSpan={3}>
                                            <div className={styles.expandedContent}>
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
                        ))}
                    </tbody>
                </table>
            </div>
            {hasMore && (
                <div className={styles.loadMoreContainer}>
                    <button
                        onClick={onLoadMore}
                        disabled={loadingMore}
                        className={styles.loadMoreButton}
                    >
                        {loadingMore ? 'Loading...' : 'Load More'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default DonationsTab; 