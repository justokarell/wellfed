import React from 'react';
import {FaBoxOpen, FaCheckCircle, FaDonate, FaHistory, FaHome, FaHourglassHalf} from 'react-icons/fa';
import {BusinessStatus} from '@/src/types/BusinessStatus';
import styles from '@/src/styles/ProfileSidebar.module.css';

interface ProfileSidebar2Props {
    activeTab: string;
    onTabChange: (tabId: string) => void;
    businessStatus: BusinessStatus;
}

interface NavItem {
    label: string;
    id: string;
    icon: React.ReactNode;
}

const ProfileSidebar: React.FC<ProfileSidebar2Props> = ({activeTab, onTabChange, businessStatus}) => {
    // Determine if user is a non-profit
    const isNonProfit = businessStatus === BusinessStatus.NON_PROFIT_VERIFIED ||
        businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED;

    // Define navigation items based on business status
    const getNavItems = (): NavItem[] => {
        if (isNonProfit) {
            return [
                {label: 'Overview', id: 'overview', icon: <FaHome/>},
                {label: 'Pending Receipts', id: 'pending', icon: <FaHourglassHalf/>},
                {label: 'Completed Receipts', id: 'completed', icon: <FaCheckCircle/>}
            ];
        } else {
            return [
                {label: 'Overview', id: 'overview', icon: <FaHome/>},
                {label: 'Inventory', id: 'inventory', icon: <FaBoxOpen/>},
                {label: 'Donation History', id: 'donations', icon: <FaHistory/>},
                {label: 'Post Donation', id: 'postDonation', icon: <FaDonate/>}
            ];
        }
    };

    const navItems = getNavItems();

    return (
        <div className={styles.sidebar}>
            <nav className={styles.nav}>
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onTabChange(item.id)}
                        className={`${isNonProfit ? styles.nonProfitTab : styles.forProfitNavItem} ${
                            activeTab === item.id ? styles.active : ''
                        }`}
                    >
                        <span className={isNonProfit ? styles.nonProfitIcon : styles.forProfitIcon}>
                            {item.icon}
                        </span>
                        <span className={isNonProfit ? styles.nonProfitLabel : styles.forProfitLabel}>
                            {item.label}
                        </span>
                    </button>
                ))}
            </nav>
        </div>
    );
};

export default ProfileSidebar;