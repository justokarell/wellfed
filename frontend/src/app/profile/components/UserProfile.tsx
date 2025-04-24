import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useAuth} from '@/src/context/AuthContext';
import {useTheme} from '@/src/context/ThemeContext';
import styles from '@/src/styles/UserProfile.module.css';
import Link from 'next/link';
import {useRouter} from 'next/router';
import ProfileSidebar from './ProfileSidebar';
import {BusinessStatus} from '@/src/types/BusinessStatus';
import {InventoryItem} from '../types/InventoryItemType';
import {DonationHistory} from '../types/DonationHistoryType';
import {fetchInventoryItems} from '../services/InventoryItemsApi';
import {fetchDonationHistory} from '../services/DonationHistoryApi';
import {DonationsTable} from '../utils/profileUtils';
import InventoryTab from './InventoryTab';
import DonationsTab from './DonationsTab';
import {PendingReceiptsTab} from '@/src/app/profile/components/PendingReceiptsTab';
import {CompletedReceiptsTab} from '@/src/app/profile/components/CompletedReceiptsTab';
import PostDonationTab from './PostDonationTab';
import {fetchPendingReceipts} from '@/src/app/profile/services/fetchPendingReceiptsApi';
import {fetchCompletedReceipts} from '@/src/app/profile/services/fetchCompletedReceiptsApi';
import Toast from '@/src/common/components/layout/Toast';
import {
    fetchNonprofitOverviewDetails,
    updateNonprofitOverviewDetails
} from '@/src/app/profile/services/nonprofitOverviewDetailsApi';
import UserProfileCancelSubscriptionModal from './UserProfileCancelSubscriptionModal';

interface UserProfileProps {
    businessStatus: BusinessStatus;
}

// Simple cache structure to store both overview and page data
interface DonationCache {
    overview: {
        donations: DonationHistory[];
        totalItems: number;
        uniqueOrganizations: number;
        totalValue: string;
        totalPages: number;
    } | null;
    pages: Record<number, {
        donations: DonationHistory[];
        totalItems: number;
        uniqueOrganizations: number;
        totalValue: string;
        totalPages: number;
    }>;
}

const UserProfile: React.FC<UserProfileProps> = ({businessStatus}) => {
    const {currentUser} = useAuth();
    const {isDarkMode} = useTheme();
    const router = useRouter();
    const { tab, ein, name, address } = router.query;
    const [activeTab, setActiveTab] = useState(tab as string || 'overview');

    // Set the tab from URL query parameter on initial load
    useEffect(() => {
        if (tab) {
            setActiveTab(tab as string);
        }
    }, [tab]);

    // For-profit state
    const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [inventoryError, setInventoryError] = useState<string | null>(null);
    
    // Cache for donations data - simple structure, no expiration
    const donationCache = useRef<DonationCache>({
        overview: null,
        pages: {}
    });
    
    const [donations, setDonations] = useState<DonationHistory[]>([]);
    const [donationHistoryLoading, setDonationHistoryLoading] = useState(true);
    const [donationHistoryError, setDonationHistoryError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [recentDonations, setRecentDonations] = useState<DonationHistory[]>([]);
    const [recentDonationsLoading, setRecentDonationsLoading] = useState(true);
    const [recentDonationsError, setRecentDonationsError] = useState<string | null>(null);
    const [totalDonations, setTotalDonations] = useState(0);
    const [uniqueOrganizations, setUniqueOrganizations] = useState(0);
    const [totalValue, setTotalValue] = useState<string>('0');
    const [expandedRows, setExpandedRows] = useState<string[]>([]);
    const [selectedDonations, setSelectedDonations] = useState<string[]>([]);

    // Non-profit state
    const [pendingReceipts, setPendingReceipts] = useState<any>(null);
    const [completedReceipts, setCompletedReceipts] = useState<any>(null);
    const [pendingPage, setPendingPage] = useState(0);
    const [completedPage, setCompletedPage] = useState(0);
    const [pendingLoading, setPendingLoading] = useState(true);
    const [completedLoading, setCompletedLoading] = useState(true);
    const [pendingError, setPendingError] = useState<string | null>(null);
    const [completedError, setCompletedError] = useState<string | null>(null);

    // Add these states for non-profit
    const [ccInputs, setCcInputs] = useState<string[]>(Array(6).fill(''));
    const [donationInstructions, setDonationInstructions] = useState('');
    const [isCurrentlyAcceptingDonations, setIsCurrentlyAcceptingDonations] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [ccEmailError, setCcEmailError] = useState<string | null>(null);
    const [isCcListLoading, setIsCcListLoading] = useState(false);
    const [ccListError, setCcListError] = useState<string | null>(null);
    const [toastMessage, setToastMessage] = useState('');
    const [toastType, setToastType] = useState<'info' | 'success' | 'error'>('info');
    const [isToastVisible, setIsToastVisible] = useState(false);
    const [initialValues, setInitialValues] = useState({
        ccList: [] as string[],
        donationInstructions: '',
        currentlyAcceptingDonations: false
    });

    // Add these new states
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);

    const [selectedDonationItems, setSelectedDonationItems] = useState<DonationHistory | null>(null);

    const isNonProfit = businessStatus === BusinessStatus.NON_PROFIT_VERIFIED ||
        businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED;

    // Replace the entire tab switching effect with a proper caching approach
    useEffect(() => {
        // Only handle for-profit tabs
        if (isNonProfit) return;
        
        if (activeTab === 'donations') {
            
            // Check if we have cached data for this page
            if (donationCache.current.pages[currentPage]) {
                // Use cached data
                const pageData = donationCache.current.pages[currentPage];
                setDonations(pageData.donations);
                setTotalPages(pageData.totalPages);
                setTotalDonations(pageData.totalItems);
                setUniqueOrganizations(pageData.uniqueOrganizations);
                setTotalValue(pageData.totalValue);
                setDonationHistoryLoading(false);
            } else {
                // No cached data, fetch from backend
                const loadDonationHistory = async () => {
                    try {
                        setDonationHistoryLoading(true);
                        const response = await fetchDonationHistory(currentPage);
                        
                        // Update cache
                        donationCache.current.pages[currentPage] = {
                            donations: response.donations,
                            totalItems: response.totalItems,
                            uniqueOrganizations: response.uniqueOrganizations,
                            totalValue: response.totalValue,
                            totalPages: response.totalPages
                        };
                        
                        setDonations(response.donations);
                        setTotalPages(response.totalPages);
                        setTotalDonations(response.totalItems);
                        setUniqueOrganizations(response.uniqueOrganizations);
                        setTotalValue(response.totalValue);
                    } catch (err) {
                        setDonationHistoryError('Failed to load donation history');
                    } finally {
                        setDonationHistoryLoading(false);
                    }
                };
                
                loadDonationHistory();
            }
        } else if (activeTab === 'overview') {
            
            // Check if we have cached overview data
            if (donationCache.current.overview) {
                // Use cached data
                const overviewData = donationCache.current.overview;
                setRecentDonations(overviewData.donations);
                setTotalDonations(overviewData.totalItems);
                setUniqueOrganizations(overviewData.uniqueOrganizations);
                setTotalValue(overviewData.totalValue);
                setRecentDonationsLoading(false);
            } else {
                // No cached data, fetch from backend
                const loadRecentDonations = async () => {
                    try {
                        setRecentDonationsLoading(true);
                        const response = await fetchDonationHistory(0, 3);
                        
                        // Update cache
                        donationCache.current.overview = {
                            donations: response.donations,
                            totalItems: response.totalItems,
                            uniqueOrganizations: response.uniqueOrganizations,
                            totalValue: response.totalValue,
                            totalPages: response.totalPages
                        };
                        
                        setRecentDonations(response.donations);
                        setTotalDonations(response.totalItems);
                        setUniqueOrganizations(response.uniqueOrganizations);
                        setTotalValue(response.totalValue);
                    } catch (err) {
                        setRecentDonationsError('Failed to load recent donations');
                    } finally {
                        setRecentDonationsLoading(false);
                    }
                };
                
                loadRecentDonations();
            }
        }
    }, [activeTab, currentPage, isNonProfit]);

    // Load appropriate data based on business status
    useEffect(() => {
        if (isNonProfit) {
            // Load non-profit data
            const loadNonProfitData = async () => {
                try {
                    setPendingLoading(true);
                    setCompletedLoading(true);
                    const pendingData = await fetchPendingReceipts(pendingPage);
                    const completedData = await fetchCompletedReceipts(completedPage);
                    setPendingReceipts(pendingData);
                    setCompletedReceipts(completedData);
                } catch (err) {
                    setPendingError('Failed to load pending receipts');
                    setCompletedError('Failed to load completed receipts');
                } finally {
                    setPendingLoading(false);
                    setCompletedLoading(false);
                }
            };
            loadNonProfitData();
        } else {
            // Load for-profit data
            const loadForProfitData = async () => {
                try {
                    setInventoryLoading(true);
                    const data = await fetchInventoryItems();
                    setInventoryItems([...data].sort((a, b) => a.name.localeCompare(b.name)));
                } catch (err) {
                    setInventoryError(err instanceof Error ? err.message : 'Failed to load inventory');
                } finally {
                    setInventoryLoading(false);
                }
            };
            loadForProfitData();
        }
    }, [isNonProfit, pendingPage, completedPage]);

    // Add this effect for loading non-profit overview details
    useEffect(() => {
        if (isNonProfit && businessStatus === BusinessStatus.NON_PROFIT_VERIFIED) {
            const loadProfileDetails = async () => {
                setIsCcListLoading(true);
                try {
                    const data = await fetchNonprofitOverviewDetails();
                    const sortedEmails = [...data.ccList].sort((a, b) => a.localeCompare(b));
                    const paddedEmails = [...sortedEmails, ...Array(6 - sortedEmails.length).fill('')];

                    setCcInputs(paddedEmails);
                    setDonationInstructions(data.donationInstructions || '');
                    setIsCurrentlyAcceptingDonations(data.currentlyAcceptingDonations);

                    setInitialValues({
                        ccList: sortedEmails,
                        donationInstructions: data.donationInstructions || '',
                        currentlyAcceptingDonations: data.currentlyAcceptingDonations
                    });
                } catch (err) {
                    setCcListError('Failed to load profile details');
                } finally {
                    setIsCcListLoading(false);
                }
            };
            loadProfileDetails();
        }
    }, [isNonProfit, businessStatus]);

    const formatMemberSince = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    };

    // Handle page changes
    const handlePendingPageChange = useCallback((page: number) => {
        setPendingPage(page);
    }, []);

    const handleCompletedPageChange = useCallback((page: number) => {
        setCompletedPage(page);
    }, []);

    const handleDonationPageChange = useCallback((page: number) => {
        setCurrentPage(page);
    }, []);

    // Add the isDeletable function that matches the one in DonationsTab
    const isDeletable = useCallback((status: string) => {
        return status === 'UNVERIFIED' ||
            status === 'PENDING_EMAIL' ||
            status === 'PENDING_NONPROFIT';
    }, []);

    // Add the cache clearing function
    const clearCache = useCallback(() => {
        donationCache.current = {
            overview: null,
            pages: {}
        };
    }, []);

    // Fix the onDonationChange function to use clearCache
    const onDonationChange = useCallback(() => {
        
        // Clear all cached data
        clearCache();
        
        // Always refresh both overview and current donation page data
        const refreshData = async () => {
            try {
                // First, refresh overview data
                setRecentDonationsLoading(true);
                const overviewResponse = await fetchDonationHistory(0, 3);
                
                donationCache.current.overview = {
                    donations: overviewResponse.donations,
                    totalItems: overviewResponse.totalItems,
                    uniqueOrganizations: overviewResponse.uniqueOrganizations,
                    totalValue: overviewResponse.totalValue,
                    totalPages: overviewResponse.totalPages
                };
                
                // Update UI if we're on the overview tab
                if (activeTab === 'overview') {
                    setRecentDonations(overviewResponse.donations);
                    setTotalDonations(overviewResponse.totalItems);
                    setUniqueOrganizations(overviewResponse.uniqueOrganizations);
                    setTotalValue(overviewResponse.totalValue);
                }
            } catch (err) {
                setRecentDonationsError('Failed to refresh overview data');
            } finally {
                if (activeTab === 'overview') {
                    setRecentDonationsLoading(false);
                }
            }
            
            // Next, refresh current page data if on donations tab
            if (activeTab === 'donations') {
                try {
                    setDonationHistoryLoading(true);
                    const pageResponse = await fetchDonationHistory(currentPage);
                    
                    donationCache.current.pages[currentPage] = {
                        donations: pageResponse.donations,
                        totalItems: pageResponse.totalItems,
                        uniqueOrganizations: pageResponse.uniqueOrganizations,
                        totalValue: pageResponse.totalValue,
                        totalPages: pageResponse.totalPages
                    };
                    
                    setDonations(pageResponse.donations);
                    setTotalPages(pageResponse.totalPages);
                    setTotalDonations(pageResponse.totalItems);
                    setUniqueOrganizations(pageResponse.uniqueOrganizations);
                    setTotalValue(pageResponse.totalValue);
                } catch (err) {
                    setDonationHistoryError('Failed to refresh donation history');
                } finally {
                    setDonationHistoryLoading(false);
                }
            }
        };
        
        // Execute the refresh
        refreshData();
    }, [activeTab, currentPage, clearCache]);

    // Add these handlers for non-profit functionality
    const handleCcInputChange = (index: number, value: string) => {
        setCcInputs(prev => {
            const newInputs = [...prev];
            newInputs[index] = value;
            return newInputs;
        });
    };

    const showToast = useCallback((message: string, type: 'info' | 'success' | 'error') => {
        setToastMessage(message);
        setToastType(type);
        setIsToastVisible(true);
        setTimeout(() => setIsToastVisible(false), 3000);
    }, []);

    const handleUpdateProfile = async () => {
        setIsSaving(true);
        setCcEmailError(null);

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const validEmails = ccInputs.filter(email => email.trim() !== '');
        const invalidEmails = validEmails.filter(email => !emailRegex.test(email));

        if (invalidEmails.length > 0) {
            showToast('One or more email addresses are invalid', 'error');
            setIsSaving(false);
            return;
        }

        try {
            const uniqueEmails = Array.from(new Set(validEmails)).sort((a, b) => a.localeCompare(b));
            await updateNonprofitOverviewDetails(uniqueEmails, donationInstructions, isCurrentlyAcceptingDonations);

            setInitialValues({
                ccList: uniqueEmails,
                donationInstructions,
                currentlyAcceptingDonations: isCurrentlyAcceptingDonations
            });

            setCcInputs([...uniqueEmails, ...Array(6 - uniqueEmails.length).fill('')]);
            setCcEmailError(null);
            showToast('Profile updated successfully!', 'success');
        } catch (err) {
            showToast(err instanceof Error ? err.message : 'Failed to update profile', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    // Add this function after handleUpdateProfile
    const hasChanges = useCallback(() => {
        // Get current valid emails
        const currentEmails = ccInputs
            .filter(email => email.trim() !== '')
            .sort((a, b) => a.localeCompare(b));

        // Compare arrays
        const emailsChanged = JSON.stringify(currentEmails) !== JSON.stringify(initialValues.ccList);

        // Compare other fields
        const instructionsChanged = donationInstructions !== initialValues.donationInstructions;
        const currentlyAcceptingDonationsChanged = isCurrentlyAcceptingDonations !== initialValues.currentlyAcceptingDonations;

        return emailsChanged || instructionsChanged || currentlyAcceptingDonationsChanged;
    }, [ccInputs, donationInstructions, isCurrentlyAcceptingDonations, initialValues]);

    // Add a handler function for the "Donate Again" button before renderMainContent
    const handleDonateAgain = useCallback((donation: DonationHistory) => {
        // Store the selected donation for prefill
        setSelectedDonationItems(donation);
        // Switch to the post donation tab
        setActiveTab('postDonation');
    }, []);

    // Render main content based on active tab and business status
    const renderMainContent = () => {
        if (isNonProfit) {
            switch (activeTab) {
                case 'pending':
                    return (
                        <PendingReceiptsTab
                            paginatedData={pendingReceipts}
                            currentPage={pendingPage}
                            isLoading={pendingLoading}
                            error={pendingError}
                            onPageChange={handlePendingPageChange}
                        />
                    );
                case 'completed':
                    return (
                        <CompletedReceiptsTab
                            paginatedData={completedReceipts}
                            currentPage={completedPage}
                            isLoading={completedLoading}
                            error={completedError}
                            onPageChange={handleCompletedPageChange}
                        />
                    );
                default:
                    return renderNonProfitOverview();
            }
        } else {
            switch (activeTab) {
                case 'inventory':
                    return (
                        <InventoryTab
                            items={inventoryItems}
                            loading={inventoryLoading}
                            error={inventoryError}
                            onUpdate={setInventoryItems}
                        />
                    );
                case 'donations':
                    return (
                        <DonationsTab
                            donations={donations}
                            loading={donationHistoryLoading}
                            error={donationHistoryError}
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handleDonationPageChange}
                            totalValue={totalValue}
                            onCacheInvalidated={onDonationChange}
                        />
                    );
                case 'postDonation':
                    return <PostDonationTab
                        ein={ein as string || (selectedDonationItems?.ein || '')}
                        name={name as string || (selectedDonationItems?.exemptOrgName || '')}
                        address={address as string || ''}
                        donationItems={selectedDonationItems?.donationItems}
                        onDonationSubmitted={() => {
                            // Clear the selected donation items after submission
                            setSelectedDonationItems(null);
                            onDonationChange();
                        }}
                           />;
                default:
                    return renderForProfitOverview();
            }
        }
    };

    // Update the renderForProfitOverview function
    const renderForProfitOverview = () => (
        <>
            <div className={styles.forProfitStatsGrid}>
                <div className={styles.forProfitStatCard}>
                    <span className={styles.forProfitStatNumber}>{totalDonations}</span>
                    <span className={styles.forProfitStatLabel}>Total Donations Posted</span>
                </div>
                <div className={styles.forProfitStatCard}>
                    <span className={styles.forProfitStatNumber}>{uniqueOrganizations}</span>
                    <span className={styles.forProfitStatLabel}>Organizations Helped</span>
                </div>
                <div className={styles.forProfitStatCard}>
                    <span className={styles.forProfitStatNumber}>
                        ${parseFloat(totalValue || '0').toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    })}
                    </span>
                    <span className={styles.forProfitStatLabel}>Total Value of Donations</span>
                </div>
            </div>

            <div className={styles.forProfitOverviewSection}>
                {recentDonationsLoading ? (
                    <div className={styles.loading}>
                        <div className={styles.spinner}></div>
                    </div>
                ) : recentDonations.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyStateIcon}>📋</div>
                        <p>No recent donations found. When you post donations, they will appear here!</p>
                    </div>
                ) : (
                    <DonationsTable
                        donations={recentDonations}
                        loading={false}
                        error={recentDonationsError}
                        selectedDonations={selectedDonations}
                        expandedRows={expandedRows}
                        limit={3}
                        onSelectDonation={(id, checked) => setSelectedDonations(prev =>
                            checked ? [...prev, id] : prev.filter(x => x !== id)
                        )}
                        onExpandRow={(id) => setExpandedRows(prev =>
                            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
                        )}
                        onSelectAll={(checked) => setSelectedDonations(
                            checked 
                                ? recentDonations
                                    .filter(d => isDeletable(d.verificationStatus))
                                    .map(d => d.extId) 
                                : []
                        )}
                        onExpandAll={() => setExpandedRows(prev =>
                            prev.length === recentDonations.length ? [] : recentDonations.map(d => d.extId)
                        )}
                        isDeletable={isDeletable}
                        showActions={true}
                        onViewAll={() => setActiveTab('donations')}
                        onBulkValidationSuccess={(ids, status) => {
                            setRecentDonations(prevDonations =>
                                prevDonations.map(donation =>
                                    ids.includes(donation.extId)
                                        ? {...donation, verificationStatus: status}
                                        : donation
                                )
                            );
                            setSelectedDonations([]);
                            
                            // Invalidate the cache when validations occur
                            onDonationChange();
                        }}
                        onBulkDeleteSuccess={(deletedDonationIds) => {
                            setRecentDonations(prevDonations =>
                                prevDonations.filter(donation => !deletedDonationIds.includes(donation.extId))
                            );
                            setSelectedDonations([]);
                            
                            // Invalidate the cache when deletions occur
                            onDonationChange();
                        }}
                        onDonateAgain={handleDonateAgain}
                    />
                )}
            </div>
        </>
    );

    // Update the renderNonProfitOverview function
    const renderNonProfitOverview = () => (
        <div className={styles.nonProfitOverviewTab}>
            <div className={styles.nonProfitOverviewContent}>
                <div className={styles.nonProfitWelcomeBox}>
                    {businessStatus === BusinessStatus.NON_PROFIT_VERIFIED && (
                        <div className={styles.nonProfitUpdateButtonContainer}>
                            <button
                                onClick={handleUpdateProfile}
                                disabled={isSaving || !hasChanges()}
                                className={styles.nonProfitUpdateProfileButton}
                            >
                                {isSaving ? 'Saving...' : 'Update Profile'}
                            </button>
                        </div>
                    )}
                    <div className={styles.nonProfitWelcomeHeader}>
                        <div className={styles.nonProfitWelcomeHeaderContent}>
                            <div className={styles.nonProfitWelcomeHeaderTop}>
                                <h2 className={styles.nonProfitWelcomeHeading}>Welcome to WellFed</h2>
                                {businessStatus === BusinessStatus.NON_PROFIT_VERIFIED && (
                                    <div className={styles.nonProfitHeaderControls}>
                                        <div className={styles.nonProfitCurrentlyAcceptingDonationsContainer}>
                                            <label className={styles.nonProfitCurrentlyAcceptingDonationsToggle}>
                                                <input
                                                    type="checkbox"
                                                    checked={isCurrentlyAcceptingDonations}
                                                    onChange={(e) => setIsCurrentlyAcceptingDonations(e.target.checked)}
                                                    className={styles.nonProfitCurrentlyAcceptingDonationsCheckbox}
                                                />
                                                <span
                                                    className={styles.nonProfitCurrentlyAcceptingDonationsSlider}></span>
                                            </label>
                                            <span className={styles.nonProfitCurrentlyAcceptingDonationsLabel}>
                                                {isCurrentlyAcceptingDonations ? 'Accepting Donations' : 'Not Accepting Donations'}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <p className={styles.nonProfitWelcomeSubheading}>
                                {businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED
                                    ? "Your account is currently pending verification."
                                    : 'Manage your donation settings below.'}
                            </p>
                        </div>
                    </div>

                    {businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED && (
                        <div className={styles.nonProfitVerificationMessage}>
                            <span className={styles.nonProfitVerificationIcon}>⏳</span>
                            <p>We'll review your non-profit status and notify you once verified.</p>
                        </div>
                    )}
                </div>

                {businessStatus === BusinessStatus.NON_PROFIT_VERIFIED && (
                    <>
                        <div className={styles.nonProfitSettingsGrid}>
                            <div className={styles.nonProfitSettingsBox}>
                                <div className={styles.nonProfitCcSection}>
                                    <h3 className={styles.nonProfitCcTitle}>CC Recipients</h3>
                                    <p className={styles.nonProfitCcDescription}>
                                        Add or modify up to 6 email addresses to be CC'd on all donation verification
                                        requests.
                                    </p>

                                    {isCcListLoading ? (
                                        <div className={styles.nonProfitLoadingOverlay}>Loading CC list...</div>
                                    ) : ccListError ? (
                                        <p className={styles.nonProfitCcError}>{ccListError}</p>
                                    ) : (
                                        <div className={styles.nonProfitCcGrid}>
                                            {ccInputs.map((email, index) => (
                                                <input
                                                    key={index}
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => handleCcInputChange(index, e.target.value)}
                                                    placeholder={`Email ${index + 1}`}
                                                    className={`${styles.nonProfitCcInput} ${
                                                        email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                                                            ? styles.nonProfitCcInputError
                                                            : ''
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className={styles.nonProfitSettingsBox}>
                                <div className={styles.nonProfitDonationInstructionsSection}>
                                    <h3 className={styles.nonProfitDonationInstructionsTitle}>
                                        Donation Instructions
                                    </h3>
                                    <p className={styles.nonProfitDonationInstructionsDescription}>
                                        Provide instructions for donors about how to make donations to your
                                        organization.
                                        This information will be visible to donors when they select your organization.
                                    </p>
                                    <textarea
                                        className={styles.nonProfitDonationInstructionsInput}
                                        value={donationInstructions}
                                        onChange={(e) => setDonationInstructions(e.target.value)}
                                        placeholder="Enter instructions for donors about how to make donations to your organization..."
                                        rows={6}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className={styles.nonProfitSubscriptionContainer}>
                            <div className={styles.nonProfitSettingsBox}>
                                <div className={styles.nonProfitSubscriptionSection}>
                                    <h3 className={styles.nonProfitSubscriptionTitle}>
                                        Subscription Management
                                    </h3>
                                    <p className={styles.nonProfitSubscriptionDescription}>
                                        Manage your WellFed subscription settings.
                                    </p>
                                    <button
                                        onClick={() => setShowCancelModal(true)}
                                        className={styles.manageSubscriptionButton}
                                    >
                                        Manage Subscription
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
            <Toast
                message={toastMessage}
                type={toastType}
                isVisible={isToastVisible}
            />
        </div>
    );

    return (
        <>
            <div className={styles.navbarSeparator}></div>

            <div className={styles.layout}>
                <ProfileSidebar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    businessStatus={businessStatus}
                />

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

                                {!isNonProfit && (
                                    <div className={styles.forProfitProfileActions}>
                                        <button
                                            onClick={() => {
                                                setSelectedDonationItems(null);
                                                setActiveTab('postDonation');
                                            }}
                                            className={styles.forProfitDonateButton}
                                        >
                                            Post New Donation
                                        </button>
                                        <Link href="/donation-map" className={styles.forProfitMapButton}>
                                            Donation Map
                                        </Link>
                                        <button
                                            onClick={() => setShowCancelModal(true)}
                                            className={styles.manageSubscriptionButton}
                                        >
                                            Manage Subscription
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {renderMainContent()}
                </div>
            </div>

            <UserProfileCancelSubscriptionModal
                isOpen={showCancelModal}
                onClose={() => setShowCancelModal(false)}
            />
        </>
    );
};

export default UserProfile; 