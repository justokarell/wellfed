import React, { useState, useEffect } from 'react';
import { fetchInventoryItems } from '@/src/app/profile/services/InventoryItemsApi';
import { InventoryItem } from '@/src/app/profile/types/InventoryItemType';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import styles from '../styles/Profile.module.css';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import ProfileSidebar from '../app/profile/components/ProfileSidebar';
import InventoryTab from '../app/profile/components/InventoryTab';
import DonationsTab from '../app/profile/components/DonationsTab';
import SettingsTab from '../app/profile/components/SettingsTab';
import { fetchDonationHistory } from '../app/profile/services/DonationHistoryApi';
import { DonationHistory } from '../app/profile/types/DonationHistoryType';

const Profile: React.FC = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('overview');
    const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [inventoryError, setInventoryError] = useState<string | null>(null);
    const [donationHistory, setDonationHistory] = useState<DonationHistory[]>([]);
    const [donationHistoryLoading, setDonationHistoryLoading] = useState(true);
    const [donationHistoryError, setDonationHistoryError] = useState<string | null>(null);

    useEffect(() => {
        // If no user is logged in, redirect to login page
        if (!authLoading && !currentUser) {
            router.push('/login');
        }
    }, [currentUser, authLoading, router]);

    useEffect(() => {
        const loadInventory = async () => {
            try {
                const data = await fetchInventoryItems();
                const sortedData = [...data].sort((a, b) => a.name.localeCompare(b.name));
                setInventoryItems(sortedData);
            } catch (err) {
                setInventoryError(err instanceof Error ? err.message : 'Failed to load inventory');
            } finally {
                setInventoryLoading(false);
            }
        };

        loadInventory();
    }, []);

    useEffect(() => {
        const loadDonationHistory = async () => {
            try {
                const data = await fetchDonationHistory();
                setDonationHistory(data);
            } catch (err) {
                setDonationHistoryError(err instanceof Error ? err.message : 'Failed to load donation history');
            } finally {
                setDonationHistoryLoading(false);
            }
        };

        loadDonationHistory();
    }, []);

    const handleInventoryUpdate = (updatedItems: InventoryItem[]) => {
        const sortedItems = [...updatedItems].sort((a, b) => a.name.localeCompare(b.name));
        setInventoryItems(sortedItems);
    };

    // Show loading state while checking authentication
    if (authLoading || !currentUser) {
        return (
            <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
                <NavBar />
                <div className={styles.content}>
                    <div className={styles.loading}></div>
                </div>
                <Footer />
            </div>
        );
    }

    // Placeholder data - in a real app, you'd fetch this from your backend
    const userStats = {
        donationsPosted: 12,
        foodSaved: "234 lbs",
        organizationsHelped: 5,
        memberSince: "January 2024"
    };

    const recentActivity = [
        { type: 'donation', title: 'Office Lunch Leftovers', date: '2 days ago', status: 'claimed' },
        { type: 'donation', title: 'Fresh Produce Box', date: '1 week ago', status: 'completed' },
        { type: 'donation', title: 'Catering Surplus', date: '2 weeks ago', status: 'expired' },
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'inventory':
                return (
                    <InventoryTab
                        items={inventoryItems}
                        loading={inventoryLoading}
                        error={inventoryError}
                        onUpdate={handleInventoryUpdate}
                    />
                );
            case 'donations':
                return (
                    <DonationsTab
                        donations={donationHistory}
                        loading={donationHistoryLoading}
                        error={donationHistoryError}
                    />
                );
            case 'settings':
                return <SettingsTab />;
            default:
                return (
                    <>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <span className={styles.statNumber}>{userStats.donationsPosted}</span>
                                <span className={styles.statLabel}>Donations Posted</span>
                            </div>
                            <div className={styles.statCard}>
                                <span className={styles.statNumber}>{userStats.foodSaved}</span>
                                <span className={styles.statLabel}>Food Saved</span>
                            </div>
                            <div className={styles.statCard}>
                                <span className={styles.statNumber}>{userStats.organizationsHelped}</span>
                                <span className={styles.statLabel}>Organizations Helped</span>
                            </div>
                            <div className={styles.statCard}>
                                <span className={styles.statNumber}>{userStats.memberSince}</span>
                                <span className={styles.statLabel}>Member Since</span>
                            </div>
                        </div>

                        <div className={styles.activitySection}>
                            <h2 className={styles.sectionTitle}>Recent Activity</h2>
                            <div className={styles.activityList}>
                                {recentActivity.map((activity, index) => (
                                    <div key={index} className={styles.activityCard}>
                                        <div className={styles.activityInfo}>
                                            <h3 className={styles.activityTitle}>{activity.title}</h3>
                                            <span className={styles.activityDate}>{activity.date}</span>
                                        </div>
                                        <span className={`${styles.activityStatus} ${styles[activity.status]}`}>
                                            {activity.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                );
        }
    };

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />

            <div className={styles.content}>
                <div className={styles.layout}>
                    <ProfileSidebar activeTab={activeTab} onTabChange={setActiveTab} />
                    <div className={styles.mainContent}>
                        <div className={styles.profileHeader}>
                            <div className={styles.profileImage}>
                                {currentUser?.photoURL ? (
                                    <Image
                                        src={currentUser.photoURL}
                                        alt="Profile"
                                        width={120}
                                        height={120}
                                        className={styles.avatar}
                                    />
                                ) : (
                                    <div className={styles.avatarPlaceholder}>
                                        {currentUser?.displayName?.[0] || currentUser?.email?.[0] || '?'}
                                    </div>
                                )}
                            </div>

                            <div className={styles.profileInfo}>
                                <div className={styles.nameSection}>
                                    <h1 className={styles.userName}>
                                        {currentUser?.displayName || currentUser?.email?.split('@')[0]}
                                    </h1>
                                    <p className={styles.userEmail}>{currentUser?.email}</p>
                                </div>
                                <div className={styles.profileActions}>
                                    <button className={styles.editButton}>Edit Profile</button>
                                    <Link href="/post-donation" className={styles.donateButton}>
                                        Post New Donation
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {renderTabContent()}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Profile; 