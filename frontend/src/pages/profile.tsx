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
import { DonationHistoryResponse } from '../app/profile/types/DonationHistoryType';

const Profile: React.FC = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('overview');
    const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [inventoryError, setInventoryError] = useState<string | null>(null);
    const [donations, setDonations] = useState<DonationHistory[]>([]);
    const [donationHistoryLoading, setDonationHistoryLoading] = useState(true);
    const [donationHistoryError, setDonationHistoryError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalDonations, setTotalDonations] = useState(0);
    const [uniqueOrganizations, setUniqueOrganizations] = useState(0);
    const [totalValue, setTotalValue] = useState<string>('0');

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
                const response = await fetchDonationHistory(0);
                setDonations(response.donations);
                setCurrentPage(response.currentPage);
                setTotalPages(response.totalPages);
                setTotalDonations(response.totalItems);
                setUniqueOrganizations(response.uniqueOrganizations);
                setTotalValue(response.totalValue);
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

    const handlePageChange = async (page: number) => {
        setDonationHistoryLoading(true);
        try {
            const response = await fetchDonationHistory(page);
            setDonations(response.donations);
            setCurrentPage(response.currentPage);
            setTotalDonations(response.totalItems);
            setUniqueOrganizations(response.uniqueOrganizations);
        } catch (err) {
            setDonationHistoryError(err instanceof Error ? err.message : 'Failed to load donations');
        } finally {
            setDonationHistoryLoading(false);
        }
    };

    const formatMemberSince = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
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

    // Placeholder data for favorite organizations
    const favoriteOrgs = [
        { name: 'Local Food Bank', address: '123 Main St, City, ST', lastDonated: '2024-01-15' },
        { name: 'Community Kitchen', address: '456 Oak Ave, City, ST', lastDonated: '2024-01-10' },
        { name: 'Homeless Shelter', address: '789 Pine Rd, City, ST', lastDonated: '2024-01-05' },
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
                    <>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <span className={styles.statNumber}>{totalDonations}</span>
                                <span className={styles.statLabel}>Total Donations Posted</span>
                            </div>
                            <div className={styles.statCard}>
                                <span className={styles.statNumber}>{uniqueOrganizations}</span>
                                <span className={styles.statLabel}>Organizations Helped</span>
                            </div>
                            <div className={styles.statCard}>
                                <span className={styles.statNumber}>
                                    ${parseFloat(totalValue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                                <span className={styles.statLabel}>Total Value of Donations</span>
                            </div>
                        </div>
                        <DonationsTab
                            donations={donations}
                            loading={donationHistoryLoading}
                            error={donationHistoryError}
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                            totalValue={totalValue}
                        />
                    </>
                );
            default:
                return (
                    <>
                        <div className={styles.favoritesSection}>
                            <h2 className={styles.sectionTitle}>Favorite Organizations</h2>
                            <div className={styles.tableContainer}>
                                <table className={styles.inventoryTable}>
                                    <thead>
                                        <tr>
                                            <th>Organization</th>
                                            <th>Address</th>
                                            <th>Last Donated</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {favoriteOrgs.map((org, index) => (
                                            <tr key={index}>
                                                <td>{org.name}</td>
                                                <td>{org.address}</td>
                                                <td>{new Date(org.lastDonated).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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
                                    <p className={styles.memberSince}>
                                        Member since {currentUser?.metadata?.creationTime ?
                                            formatMemberSince(Date.parse(currentUser.metadata.creationTime)) :
                                            'Loading...'}
                                    </p>
                                </div>
                                <div className={styles.profileActions}>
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