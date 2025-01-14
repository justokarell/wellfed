import React, { useState } from 'react';
import { DonationHistory } from '@/src/app/profile/types/DonationHistoryType';
import styles from '@/src/styles/DonationConfirmationForm.module.css';

interface DonationConfirmationFormProps {
    donation: DonationHistory;
    displayName: string;
}

const DonationConfirmationForm: React.FC<DonationConfirmationFormProps> = ({ donation, displayName }) => {
    const [signature, setSignature] = useState('');

    const formatCurrency = (value: string | number) => {
        return `$${Number(value).toFixed(2)}`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Donation Receipt</h1>

            {/* Header Information */}
            <div className={styles.receiptHeader}>
                <div className={styles.headerSection}>
                    <h2>Date of Donation</h2>
                    <p className={styles.headerValue}>{formatDate(donation.donationDate)}</p>
                </div>

                <div className={styles.headerSection}>
                    <h2>Donor Organization</h2>
                    <p className={styles.headerValue}>{displayName}</p>
                </div>

                <div className={styles.headerSection}>
                    <h2>Recipient Organization</h2>
                    <div className={styles.orgInfo}>
                        <p className={styles.headerValue}>{donation.exemptOrgName}</p>
                        <p className={styles.einValue}>EIN: {donation.ein}</p>
                    </div>
                </div>
            </div>

            {/* Donated Items */}
            <div className={styles.section}>
                <h2>Donated Items</h2>
                <table className={styles.itemsTable}>
                    <thead>
                        <tr>
                            <th>Item Name</th>
                            <th>Quantity</th>
                            <th>Unit Cost</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {donation.donationItems.map((item, index) => (
                            <tr key={index}>
                                <td>{item.itemName}</td>
                                <td>{item.quantity}</td>
                                <td>{formatCurrency(item.unitCostAtDonation)}</td>
                                <td>{formatCurrency(item.quantity * Number(item.unitCostAtDonation))}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className={styles.totalValueSection}>
                    <p className={styles.totalValue}>
                        Total Donation Value: {formatCurrency(donation.totalValue)}
                    </p>
                    <p className={styles.totalValueFootnote}>
                        * Please refer to the notice at the bottom regarding the nature of these values
                    </p>
                </div>
            </div>

            {/* Food Donation Agreement */}
            <div className={styles.section}>
                <h2>Food Donation Agreement</h2>
                <p>If this donation includes food items, both the Donor Organiation (stated above) and the Recipient Organization (stated above) agree to the following:</p>
                <ol className={styles.clauses}>
                    <li>
                        The Donor Organization has made a contribution of apparently wholesome food.
                        Apparently wholesome food is food intended for human consumption that meets all quality and labeling standards
                        imposed by federal, state, and local laws and regulations even though the food may not be readily marketable due to
                        appearance, age, freshness, grade, size, surplus, or other conditions.
                    </li>
                    <li>The Recipient Organization will only use this food for the care of the ill, the needy, or infants.</li>
                    <li>The use of the food is related to the Recipient Organization's exempt purpose or function.</li>
                    <li>The Recipient Organization doesn't transfer the food for money, other property, or services.</li>
                    <li>The Recipient Organization complies with statements 2, 3, and 4.</li>
                    <li>The Recipient Organization is not a private nonoperating foundation.</li>
                    <li>
                        The food satisfies any applicable requirements of the Federal Food, Drug, and Cosmetic Act and regulations
                        on the date of transfer and for the previous 180 days.
                    </li>
                </ol>
            </div>

            {/* Value Disclaimer */}
            <div className={styles.section}>
                <p className={styles.disclaimer}>
                    NOTICE: The unit costs, total value per item, and total value of the entire donation specified herein are solely provided by the Donor Organization
                    and represent estimated fair market values and/or basis costs at the time of donation. These values are necessary for the Donor Organization's accounting records and they do not constitute or represent any monetary
                    exchange between the Donor Organization and the Recipient Organization. No cash or monetary compensation has been or will be provided to the
                    Recipient Organization unless explicitly stated as "cash" or equivalent terminology in the itemized list above.
                </p>
            </div>

            {/* Interactive Elements */}
            <div className={styles.section}>
                <label>
                    <input type="checkbox" /> I confirm that the information above is accurate.
                </label>
                <div className={styles.signaturePad}>
                    <p>Signature:</p>
                    <div className={styles.signatureInput}>
                        <input
                            type="text"
                            placeholder="Type your full name"
                            onChange={(e) => setSignature(e.target.value)}
                            maxLength={80}
                            className={styles.nameInput}
                        />
                        <div className={styles.signatureDisplay}>
                            {signature}
                        </div>
                        <p className={styles.signatureDisclaimer}>
                            By typing my name above, I understand that this constitutes a legally valid electronic signature
                            under the Electronic Signatures in Global and National Commerce Act (ESIGN). This electronic
                            signature carries the same weight and legal effect as a handwritten signature.
                        </p>
                    </div>
                </div>
                <button className={styles.submitButton}>Submit Confirmation</button>
            </div>
        </div>
    );
};

export default DonationConfirmationForm; 