import React from 'react';
import styles from '../../../styles/Profile.module.css';
import { DonationHistory } from '../types/DonationHistoryType';

interface DonationsTabProps {
    donations: DonationHistory[];
    loading: boolean;
    error: string | null;
}

const DonationsTab: React.FC<DonationsTabProps> = ({
    donations = [],
    loading = false,
    error = null
}) => {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatCurrency = (value: string) => {
        return `$${parseFloat(value).toFixed(2)}`;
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
            <h2 className={styles.sectionTitle}>Donation History</h2>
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
                            <tr key={donation.extId}>
                                <td>{formatDate(donation.donationDate)}</td>
                                <td>{donation.exemptOrgName}</td>
                                <td>{formatCurrency(donation.totalValue)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DonationsTab; 