import React from 'react';
import styles from '../../../styles/Profile.module.css';

const DonationsTab: React.FC = () => {
    return (
        <div>
            <h2 className={styles.sectionTitle}>Donation History</h2>
            <p className={styles.comingSoonMessage}>Donation history coming soon...</p>
        </div>
    );
};

export default DonationsTab; 