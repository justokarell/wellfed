import React, {useState, useEffect, useCallback} from 'react';
import { useAuth } from '@/src/context/AuthContext';
import styles from '@/src/styles/Profile.module.css';
import Link from 'next/link';
import ProfileSidebar from './ProfileSidebar';
import InventoryTab from './InventoryTab';
import DonationsTab from './DonationsTab';
import { InventoryItem } from '../types/InventoryItemType';
import { DonationHistory } from '../types/DonationHistoryType';
import { fetchInventoryItems } from '../services/InventoryItemsApi';
import { fetchDonationHistory } from '../services/DonationHistoryApi';

/**
 * RegularProfile component for non-nonprofit users
 * Displays user profile, inventory items, and donation history
 * Works with the improved AuthContext with caching
 */
const RegularProfile: React.FC = () => {
    const { currentUser } = useAuth();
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

    // Dummy data for favorite organizations
    const favoriteOrgs = [
        { name: 'Local Food Bank', address: '123 Main St, City, ST', lastDonated: '2024-01-15' },
        { name: 'Community Kitchen', address: '456 Oak Ave, City, ST', lastDonated: '2024-01-10' },
        { name: 'Homeless Shelter', address: '789 Pine Rd, City, ST', lastDonated: '2024-01-05' },
    ];

    // Load inventory items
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

    // Load donation history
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

    const handleInventoryUpdate = useCallback((updatedItems: InventoryItem[]) => {
        const sortedItems = [...updatedItems].sort((a, b) => a.name.localeCompare(b.name));
        setInventoryItems(sortedItems);
    }, []);

    const handlePageChange = useCallback(async (page: number) => {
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
    }, []);

    const formatMemberSince = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    };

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
                                    ${parseFloat(totalValue || '0').toLocaleString('en-US', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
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
            <>
            {/* Add navbar separator line */}
            <div className={styles.navbarSeparator}></div>
            
            <div className={styles.layout}>
                <ProfileSidebar activeTab={activeTab} onTabChange={setActiveTab} />
                <div className={styles.mainContent}>
                    <div className={styles.profileHeader}>
                        <div className={styles.profileImage}>
                            <div className={styles.avatarPlaceholder}>
                                {currentUser?.displayName?.[0] || currentUser?.email?.[0] || '?'}
                            </div>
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
        </>
    );
};

export default RegularProfile; 