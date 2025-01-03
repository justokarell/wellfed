import React from 'react';
import styles from '../../../styles/ProfileSidebar.module.css';
import Link from 'next/link';
import { useRouter } from 'next/router';

interface NavItem {
    label: string;
    id: string;
}

interface ProfileSidebarProps {
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

const navItems: NavItem[] = [
    { label: 'Overview', id: 'overview' },
    { label: 'Inventory', id: 'inventory' },
    { label: 'Donation History', id: 'donations' },
    { label: 'Settings', id: 'settings' },
];

const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ activeTab, onTabChange }) => {
    return (
        <div className={styles.sidebar}>
            <nav className={styles.nav}>
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onTabChange(item.id)}
                        className={`${styles.navItem} ${activeTab === item.id ? styles.active : ''
                            }`}
                    >
                        <span className={styles.label}>{item.label}</span>
                    </button>
                ))}
            </nav>
        </div>
    );
};

export default ProfileSidebar; 