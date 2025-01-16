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
                className={`${styles.tab} ${activeTab === 'receipts' ? styles.active : ''}`}
                onClick={() => onTabChange('receipts')}
            >
                Receipts
            </button>
        </div>
    );
};

export default NonProfitProfileSidebar; 