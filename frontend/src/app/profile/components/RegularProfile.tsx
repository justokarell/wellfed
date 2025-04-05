import React, {useCallback, useEffect, useState, useRef} from 'react';
import {useAuth} from '@/src/context/AuthContext';
import styles from '@/src/styles/Profile.module.css';
import Link from 'next/link';
import ProfileSidebar from './ProfileSidebar';
import InventoryTab from './InventoryTab';
import DonationsTab from './DonationsTab';
import {InventoryItem} from '../types/InventoryItemType';
import {DonationHistory} from '../types/DonationHistoryType';
import {fetchInventoryItems} from '../services/InventoryItemsApi';
import {fetchDonationHistory} from '../services/DonationHistoryApi';
import {DonationsTable} from '../utils/profileUtils';

/**
 * RegularProfile component for non-nonprofit users
 * Displays user profile, inventory items, and donation history
 * Works with the improved AuthContext with caching
 */
const RegularProfile: React.FC = () => {
    const { currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    
    // Inventory state
    const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [inventoryError, setInventoryError] = useState<string | null>(null);
    
    // Donation history cache and state
    const donationCache = useRef<Record<number, DonationHistory[]>>({});
    const [donations, setDonations] = useState<DonationHistory[]>([]);
    const [donationHistoryLoading, setDonationHistoryLoading] = useState(true);
    const [donationHistoryError, setDonationHistoryError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    
    // Overview tab donation state - separate from donation tab
    const [recentDonations, setRecentDonations] = useState<DonationHistory[]>([]);
    const [recentDonationsLoading, setRecentDonationsLoading] = useState(true);
    const [recentDonationsError, setRecentDonationsError] = useState<string | null>(null);
    
    // Shared stats
    const [totalDonations, setTotalDonations] = useState(0);
    const [uniqueOrganizations, setUniqueOrganizations] = useState(0);
    const [totalValue, setTotalValue] = useState<string>('0');
    
    // UI state
    const [expandedRows, setExpandedRows] = useState<string[]>([]);
    const [selectedDonations, setSelectedDonations] = useState<string[]>([]);

    // Add this at the top of the component
    const CACHE_PAGE_LIMIT = 15;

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

    // Load most recent donations for overview tab (always page 0, limit 3)
    useEffect(() => {
        const loadRecentDonations = async () => {
            try {
                setRecentDonationsLoading(true);
                const response = await fetchDonationHistory(0, 3); // Always page 0, limit 3
                setRecentDonations(response.donations);
                
                // Update shared stats if not already set
                if (totalDonations === 0) {
                    setTotalDonations(response.totalItems);
                    setUniqueOrganizations(response.uniqueOrganizations);
                    setTotalValue(response.totalValue);
                }
            } catch (err) {
                setRecentDonationsError(err instanceof Error ? err.message : 'Failed to load recent donations');
            } finally {
                setRecentDonationsLoading(false);
            }
        };

        loadRecentDonations();
    }, []);

    // Add the manageCacheSize function before it's used
    const manageCacheSize = useCallback(() => {
        const cacheKeys = Object.keys(donationCache.current).map(key => parseInt(key));
        
        if (cacheKeys.length > CACHE_PAGE_LIMIT) {
            // Sort keys by distance from current page
            const sortedKeys = cacheKeys.sort((a, b) => {
                return Math.abs(a - currentPage) - Math.abs(b - currentPage);
            });
            
            // Keep the current page and the closest pages up to the limit
            const keysToKeep = sortedKeys.slice(0, CACHE_PAGE_LIMIT);
            const newCache: Record<number, DonationHistory[]> = {};
            
            keysToKeep.forEach(key => {
                newCache[key] = donationCache.current[key];
            });
            
            donationCache.current = newCache;
        }
    }, [currentPage]);

    // Load donation history for donations tab (paginated) - with caching
    useEffect(() => {
        const loadDonationHistory = async () => {
            // Only fetch if we're on the donations tab
            if (activeTab === 'donations') {
                // Check if we have this page cached
                if (donationCache.current[currentPage]) {
                    // Use cached data
                    setDonations(donationCache.current[currentPage]);
                    setDonationHistoryLoading(false);
                    
                    // Make sure cache doesn't exceed size limit after page change
                    manageCacheSize();
                } else {
                    // Fetch new data
                    try {
                        setDonationHistoryLoading(true);
                        const response = await fetchDonationHistory(currentPage);
                        
                        // Update cache and state
                        donationCache.current[currentPage] = response.donations;
                        setDonations(response.donations);
                        setCurrentPage(response.currentPage);
                        setTotalPages(response.totalPages);
                        setTotalDonations(response.totalItems);
                        setUniqueOrganizations(response.uniqueOrganizations);
                        setTotalValue(response.totalValue);
                        
                        // Make sure cache doesn't exceed size limit after adding a new page
                        manageCacheSize();
                    } catch (err) {
                        setDonationHistoryError(err instanceof Error ? err.message : 'Failed to load donation history');
                    } finally {
                        setDonationHistoryLoading(false);
                    }
                }
            }
        };

        loadDonationHistory();
    }, [activeTab, currentPage, manageCacheSize]);

    const handleInventoryUpdate = useCallback((updatedItems: InventoryItem[]) => {
        const sortedItems = [...updatedItems].sort((a, b) => a.name.localeCompare(b.name));
        setInventoryItems(sortedItems);
    }, []);

    const handlePageChange = useCallback(async (page: number) => {
        setCurrentPage(page);
    }, []);

    const formatMemberSince = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    };

    // Handler for expanding a row in overview
    const handleExpandRow = useCallback((extId: string) => {
        setExpandedRows(prev => {
            if (prev.includes(extId)) {
                return prev.filter(id => id !== extId);
            } else {
                return [...prev, extId];
            }
        });
    }, []);

    // Handler for expanding all rows in overview
    const handleExpandAll = useCallback(() => {
        const currentDonations = activeTab === 'overview' ? recentDonations : donations;
        if (expandedRows.length === currentDonations.length) {
            setExpandedRows([]);
        } else {
            setExpandedRows(currentDonations.map(d => d.extId));
        }
    }, [recentDonations, donations, expandedRows.length, activeTab]);

    // Handler for selecting a donation
    const handleSelectDonation = useCallback((extId: string, checked: boolean) => {
        setSelectedDonations(prev => {
            if (checked) {
                return [...prev, extId];
            } else {
                return prev.filter(id => id !== extId);
            }
        });
    }, []);

    // Handler for selecting all donations
    const handleSelectAll = useCallback((checked: boolean) => {
        const currentDonations = activeTab === 'overview' ? recentDonations : donations;
        if (checked) {
            setSelectedDonations(currentDonations.filter(d => isDeletable(d.verificationStatus)).map(d => d.extId));
        } else {
            setSelectedDonations([]);
        }
    }, [recentDonations, donations, activeTab]);

    // Check if a donation is deletable based on its status
    const isDeletable = useCallback((status: string) => {
        return status === 'UNVERIFIED' ||
            status === 'PENDING_EMAIL' ||
            status === 'PENDING_NONPROFIT';
    }, []);

    // Handler for "View All" button in the overview
    const handleViewAll = useCallback(() => {
        setActiveTab('donations');
    }, []);

    const handleBulkValidationSuccess = useCallback((
        validatedDonationIds: string[], 
        status: 'PENDING_EMAIL' | 'PENDING_NONPROFIT' | 'SELF_VERIFIED'
    ) => {
        // Update recent donations for overview
        setRecentDonations(prevDonations =>
            prevDonations.map(donation =>
                validatedDonationIds.includes(donation.extId)
                    ? { ...donation, verificationStatus: status }
                    : donation
            )
        );
        
        // Update current donations for the current page
        setDonations(prevDonations =>
            prevDonations.map(donation =>
                validatedDonationIds.includes(donation.extId)
                    ? { ...donation, verificationStatus: status }
                    : donation
            )
        );
        
        // Update cached data for all pages
        Object.keys(donationCache.current).forEach(pageKey => {
            const page = parseInt(pageKey);
            donationCache.current[page] = donationCache.current[page].map(donation =>
                validatedDonationIds.includes(donation.extId)
                    ? { ...donation, verificationStatus: status }
                    : donation
            );
        });
        
        setSelectedDonations([]); // Clear selections after successful validation
    }, []);

    const handleBulkDeleteSuccess = useCallback((deletedDonationIds: string[]) => {
        // Update recent donations for overview
        setRecentDonations(prevDonations =>
            prevDonations.filter(donation => !deletedDonationIds.includes(donation.extId))
        );
        
        // Update current donations for the current page
        setDonations(prevDonations =>
            prevDonations.filter(donation => !deletedDonationIds.includes(donation.extId))
        );
        
        // Update cached data for all pages
        Object.keys(donationCache.current).forEach(pageKey => {
            const page = parseInt(pageKey);
            donationCache.current[page] = donationCache.current[page].filter(
                donation => !deletedDonationIds.includes(donation.extId)
            );
        });
        
        // Invalidate cache to force a refresh on next page change
        if (deletedDonationIds.length > 0) {
            // Only retain the current page in the cache
            const currentCache = donationCache.current[currentPage];
            donationCache.current = {};
            donationCache.current[currentPage] = currentCache;
        }
        
        setSelectedDonations([]);
        
        // Refresh the recent donations after deletion
        fetchDonationHistory(0, 3).then(response => {
            setRecentDonations(response.donations);
        }).catch(err => {
            console.error("Error refreshing recent donations:", err);
        });
        
        // After deletion, make sure the cache doesn't exceed the limit
        manageCacheSize();
    }, [currentPage, manageCacheSize]);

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
                        
                        <div className={styles.overviewSection}>
                            <DonationsTable
                                donations={recentDonations}
                                loading={recentDonationsLoading}
                                error={recentDonationsError}
                                selectedDonations={selectedDonations}
                                expandedRows={expandedRows}
                                limit={3}
                                onSelectDonation={handleSelectDonation}
                                onExpandRow={handleExpandRow}
                                onSelectAll={handleSelectAll}
                                onExpandAll={handleExpandAll}
                                isDeletable={isDeletable}
                                showActions={true}
                                onViewAll={handleViewAll}
                                onBulkValidationSuccess={handleBulkValidationSuccess}
                                onBulkDeleteSuccess={handleBulkDeleteSuccess}
                            />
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