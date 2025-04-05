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
import { getVerificationIcon } from '../utils/profileUtils';
import { FaShieldAlt, FaChevronDown } from 'react-icons/fa';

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
    const [expandedRow, setExpandedRow] = useState<string[]>([]);
    const [selectedDonations, setSelectedDonations] = useState<string[]>([]);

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

    const handleExpandRow = (extId: string) => {
        if (expandedRow.includes(extId)) {
            setExpandedRow(expandedRow.filter(id => id !== extId));
        } else {
            setExpandedRow([...expandedRow, extId]);
        }
    };

    const handleSelectDonation = (extId: string, checked: boolean) => {
        if (checked) {
            setSelectedDonations([...selectedDonations, extId]);
        } else {
            setSelectedDonations(selectedDonations.filter(id => id !== extId));
        }
    };

    const formatCurrency = (value: string) => {
        return `$${parseFloat(value).toFixed(2)}`;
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
                            <div className={styles.sectionHeader}>
                                <div className={styles.titleSection}>
                                    <h2 className={styles.sectionTitle}>Recent Donations</h2>
                                </div>
                                <Link href="#" onClick={(e) => { e.preventDefault(); setActiveTab('donations'); }} className={styles.viewAllLink}>
                                    View All
                                </Link>
                            </div>
                            
                            <div className={styles.donationsTableContainer}>
                                {donationHistoryLoading ? (
                                    <div className={styles.loading}>Loading recent donations...</div>
                                ) : donationHistoryError ? (
                                    <div className={styles.error}>{donationHistoryError}</div>
                                ) : donations.length === 0 ? (
                                    <div className={styles.emptyMessage}>No donations found.</div>
                                ) : (
                                    <table className={styles.inventoryTable}>
                                        <thead>
                                            <tr>
                                                <th className={styles.checkboxCell}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedDonations.length === Math.min(donations.length, 3)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setSelectedDonations(donations.slice(0, 3).map(d => d.extId));
                                                            } else {
                                                                setSelectedDonations([]);
                                                            }
                                                        }}
                                                    />
                                                </th>
                                                <th className={styles.expandCell}>
                                                    <FaChevronDown
                                                        className={styles.expandIcon}
                                                        onClick={() => {
                                                            if (expandedRow.length === Math.min(donations.length, 3)) {
                                                                setExpandedRow([]);
                                                            } else {
                                                                setExpandedRow(donations.slice(0, 3).map(d => d.extId));
                                                            }
                                                        }}
                                                    />
                                                </th>
                                                <th>Submission Date</th>
                                                <th>Organization</th>
                                                <th>Total Value</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {donations.slice(0, 3).map((donation) => (
                                                <React.Fragment key={donation.extId}>
                                                    <tr className={`${styles.donationRow} ${expandedRow.includes(donation.extId) ? styles.expanded : ''}`}>
                                                        <td className={styles.checkboxCell}>
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedDonations.includes(donation.extId)}
                                                                onChange={(e) => handleSelectDonation(donation.extId, e.target.checked)}
                                                            />
                                                        </td>
                                                        <td className={styles.expandCell}>
                                                            <button
                                                                onClick={() => handleExpandRow(donation.extId)}
                                                                className={styles.expandButton}
                                                            >
                                                                <svg
                                                                    className={`${styles.chevron} ${expandedRow.includes(donation.extId) ? styles.chevronUp : ''}`}
                                                                    width="16"
                                                                    height="16"
                                                                    viewBox="0 0 16 16"
                                                                    fill="currentColor"
                                                                >
                                                                    <path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" />
                                                                </svg>
                                                            </button>
                                                        </td>
                                                        <td className={styles.dateCell}>
                                                            {new Date(donation.donationDate).toLocaleDateString('en-US', {
                                                                year: 'numeric',
                                                                month: 'long',
                                                                day: 'numeric'
                                                            })}
                                                        </td>
                                                        <td>{donation.exemptOrgName}</td>
                                                        <td>${parseFloat(donation.totalValue).toFixed(2)}</td>
                                                        <td className={styles.verificationCell}>
                                                            {getVerificationIcon(donation.verificationStatus)}
                                                        </td>
                                                    </tr>
                                                    {expandedRow.includes(donation.extId) && (
                                                        <tr className={styles.expandedRow}>
                                                            <td colSpan={6}>
                                                                <div className={styles.expandedContent}>
                                                                    <div className={styles.verificationInfo}>
                                                                        <div className={styles.donationMetadata}>
                                                                            <div className={styles.einInfo}>
                                                                                <span className={styles.metadataLabel}>EIN:</span>
                                                                                <span className={styles.einValue}>{donation.ein}</span>
                                                                            </div>
                                                                            <div className={styles.verificationStatus}>
                                                                                <FaShieldAlt className={styles.verificationIcon} />
                                                                                <span className={styles.metadataLabel}>Status:</span>
                                                                                <span>{donation.verificationStatus.replace(/_/g, ' ')}</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <table className={styles.nestedTable}>
                                                                        <thead>
                                                                            <tr>
                                                                                <th>Item Name</th>
                                                                                <th>Quantity</th>
                                                                                <th>Unit Cost</th>
                                                                                <th>Total</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {(donation.donationItems || []).map((item, index) => (
                                                                                <tr key={index}>
                                                                                    <td>{item.itemName}</td>
                                                                                    <td>{item.quantity}</td>
                                                                                    <td>{formatCurrency(item.unitCostAtDonation)}</td>
                                                                                    <td>
                                                                                        {formatCurrency(
                                                                                            (parseFloat(item.unitCostAtDonation) * item.quantity).toString()
                                                                                        )}
                                                                                    </td>
                                                                                </tr>
                                                                            ))}
                                                                        </tbody>
                                                                    </table>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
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