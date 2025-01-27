import React from 'react';
import styles from '@/src/styles/NonProfitProfile.module.css';

interface NonProfitProfileSidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

const NonProfitProfileSidebar: React.FC<NonProfitProfileSidebarProps> = ({ activeTab, onTabChange }) => {
    return (
        <div className={styles.sidebar}>
            <button
                className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
                onClick={() => onTabChange('overview')}
            >
                Overview
            </button>
            <button
                className={`${styles.tab} ${activeTab === 'pending' ? styles.active : ''}`}
                onClick={() => onTabChange('pending')}
            >
                Pending Receipts
            </button>
            <button
                className={`${styles.tab} ${activeTab === 'completed' ? styles.active : ''}`}
                onClick={() => onTabChange('completed')}
            >
                Completed Receipts
            </button>
        </div>
    );
};

export default NonProfitProfileSidebar; 