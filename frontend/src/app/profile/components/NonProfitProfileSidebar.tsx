import React from 'react';
import styles from '@/src/styles/NonProfitProfile.module.css';
import { FaHome, FaHourglassHalf, FaCheckCircle } from 'react-icons/fa';

interface NonProfitProfileSidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

const NonProfitProfileSidebar: React.FC<NonProfitProfileSidebarProps> = ({ activeTab, onTabChange }) => {
    return (
        <div className={styles.sidebar}>
            <nav className={styles.nav}>
                <button
                    className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
                    onClick={() => onTabChange('overview')}
                >
                    <span className={styles.icon}>
                        <FaHome />
                    </span>
                    <span className={styles.label}>Overview</span>
                </button>
                <button
                    className={`${styles.tab} ${activeTab === 'pending' ? styles.active : ''}`}
                    onClick={() => onTabChange('pending')}
                >
                    <span className={styles.icon}>
                        <FaHourglassHalf />
                    </span>
                    <span className={styles.label}>Pending Receipts</span>
                </button>
                <button
                    className={`${styles.tab} ${activeTab === 'completed' ? styles.active : ''}`}
                    onClick={() => onTabChange('completed')}
                >
                    <span className={styles.icon}>
                        <FaCheckCircle />
                    </span>
                    <span className={styles.label}>Completed Receipts</span>
                </button>
            </nav>
        </div>
    );
};

export default NonProfitProfileSidebar; 