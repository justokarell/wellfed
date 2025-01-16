import React from 'react';
import styles from '@/src/styles/NonProfitProfile.module.css';
import { useAuth } from '@/src/context/AuthContext';
import { BusinessStatus } from '@/src/types/BusinessStatus';

const ReceiptsTab: React.FC = () => {
    const { businessStatus } = useAuth();
    const isVerified = businessStatus === BusinessStatus.NON_PROFIT_VERIFIED;

    if (!isVerified) {
        return (
            <div className={styles.overviewTab}>
                <h2>Receipts</h2>
                <p>Your donation receipts will be available here once your non-profit status is verified.</p>
            </div>
        );
    }

    // Dummy data for now
    const dummyReceipts = [
        {
            id: 1,
            date: '2024-01-15',
            donorName: 'Local Restaurant',
            items: [
                { name: 'Fresh Produce', quantity: '50 lbs', value: '$150' },
                { name: 'Canned Goods', quantity: '100 units', value: '$200' }
            ],
            totalValue: '$350'
        },
        // Add more dummy receipts as needed
    ];

    return (
        <div className={styles.receiptsTab}>
            <h2>Donation Receipts</h2>
            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Donor</th>
                            <th>Items</th>
                            <th>Total Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        {dummyReceipts.map(receipt => (
                            <tr key={receipt.id}>
                                <td>{new Date(receipt.date).toLocaleDateString()}</td>
                                <td>{receipt.donorName}</td>
                                <td>
                                    {receipt.items.map(item =>
                                        `${item.name} (${item.quantity})`
                                    ).join(', ')}
                                </td>
                                <td>{receipt.totalValue}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ReceiptsTab; 