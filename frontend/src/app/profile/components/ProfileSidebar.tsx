import React from 'react';
import styles from '../../../styles/ProfileSidebar.module.css';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaHome, FaBoxOpen, FaHistory } from 'react-icons/fa';

interface NavItem {
    label: string;
    id: string;
    icon: React.ReactNode;
}

interface ProfileSidebarProps {
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

const navItems: NavItem[] = [
    { label: 'Overview', id: 'overview', icon: <FaHome /> },
    { label: 'Inventory', id: 'inventory', icon: <FaBoxOpen /> },
    { label: 'Donation History', id: 'donations', icon: <FaHistory /> },
];

const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ activeTab, onTabChange }) => {
    return (
        <div className={styles.sidebar}>
            <nav className={styles.nav}>
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onTabChange(item.id)}
                        className={`${styles.navItem} ${activeTab === item.id ? styles.active : ''}`}
                    >
                        <span className={styles.icon}>{item.icon}</span>
                        <span className={styles.label}>{item.label}</span>
                    </button>
                ))}
            </nav>
        </div>
    );
};

export default ProfileSidebar; 