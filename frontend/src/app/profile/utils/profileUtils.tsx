import React, {useCallback, useState} from 'react';
import {FaChevronDown, FaExclamationCircle, FaTrash, FaUserCheck} from 'react-icons/fa';
import {RiMailCheckFill, RiUserShared2Line} from "react-icons/ri";
import {MdEditDocument, MdOutgoingMail} from "react-icons/md";
import styles from '@/src/styles/UserProfile.module.css';
import {DonationHistory} from '../types/DonationHistoryType';
import Link from 'next/link';
import BulkValidationModal from '@/src/common/components/BulkValidationModal';
import BulkDeleteModal from '@/src/common/components/BulkDeleteModal';

/**
 * Returns the appropriate verification icon based on the donation verification status
 */
export const getVerificationIcon = (status: string, showText: boolean = false) => {
    switch (status) {
        case 'VERIFIED_BY_NONPROFIT':
            return (
                <span className={styles.forProfitStatusWithText}>
                    <span className={styles.forProfitVerifiedIcon}><FaUserCheck/></span>
                    {showText && <span className={styles.forProfitStatusText}>Verified By Non Profit</span>}
                </span>
            );
        case 'VERIFIED_BY_EMAIL':
            return (
                <span className={styles.forProfitStatusWithText}>
                    <span className={styles.forProfitEmailVerifiedIcon}><RiMailCheckFill/></span>
                    {showText && <span className={styles.forProfitStatusText}>Verified By Email</span>}
                </span>
            );
        case 'SELF_VERIFIED':
            return (
                <span className={styles.forProfitStatusWithText}>
                    <span className={styles.forProfitSelfVerifiedIcon}><MdEditDocument/></span>
                    {showText && <span className={styles.forProfitStatusText}>Self Verified</span>}
                </span>
            );
        case 'PENDING_EMAIL':
            return (
                <span className={styles.forProfitStatusWithText}>
                    <span className={styles.forProfitPendingEmailIcon}><MdOutgoingMail/></span>
                    {showText && <span className={styles.forProfitStatusText}>Pending Email</span>}
                </span>
            );
        case 'PENDING_NONPROFIT':
            return (
                <span className={styles.forProfitStatusWithText}>
                    <span className={styles.forProfitPendingNonprofitIcon}><RiUserShared2Line/></span>
                    {showText && <span className={styles.forProfitStatusText}>Pending Non Profit</span>}
                </span>
            );
        default:
            return (
                <span className={styles.forProfitStatusWithText}>
                    <span className={styles.forProfitUnverifiedIcon}><FaExclamationCircle/></span>
                    {showText && <span className={styles.forProfitStatusText}>Unverified</span>}
                </span>
            );
    }
};

interface DonationsTableProps {
    donations: DonationHistory[];
    loading: boolean;
    error: string | null;
    selectedDonations: string[];
    expandedRows: string[];
    limit?: number;
    onSelectDonation: (id: string, checked: boolean) => void;
    onExpandRow: (id: string) => void;
    onSelectAll: (checked: boolean) => void;
    onExpandAll: () => void;
    isDeletable: (status: string) => boolean;
    showActions?: boolean;
    onViewAll?: () => void;
    onBulkValidationSuccess?: (ids: string[], status: 'PENDING_EMAIL' | 'PENDING_NONPROFIT' | 'SELF_VERIFIED') => void;
    onBulkDeleteSuccess?: (ids: string[]) => void;
    onDonateAgain?: (donation: DonationHistory) => void;
}

/**
 * Reusable donations table component that can be used in both overview and donation history tabs
 */
export const DonationsTable: React.FC<DonationsTableProps> = ({
                                                                  donations,
                                                                  loading,
                                                                  error,
                                                                  selectedDonations,
                                                                  expandedRows,
                                                                  limit,
                                                                  onSelectDonation,
                                                                  onExpandRow,
                                                                  onSelectAll,
                                                                  onExpandAll,
                                                                  isDeletable,
                                                                  showActions = false,
                                                                  onViewAll,
                                                                  onBulkValidationSuccess,
                                                                  onBulkDeleteSuccess,
                                                                  onDonateAgain
                                                              }) => {
    const displayDonations = limit ? donations.slice(0, limit) : donations;
    const [showBulkValidationModal, setShowBulkValidationModal] = useState(false);
    const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
    const [modalKey, setModalKey] = useState(0);
    const [deleteModalKey, setDeleteModalKey] = useState(0);
    const [allExpanded, setAllExpanded] = useState(false);

    const formatCurrency = (value: string) => {
        return `$${parseFloat(value).toFixed(2)}`;
    };

    const handleBulkValidationSuccess = useCallback((
        validatedDonationIds: string[],
        status: 'PENDING_EMAIL' | 'PENDING_NONPROFIT' | 'SELF_VERIFIED'
    ) => {
        if (onBulkValidationSuccess) {
            onBulkValidationSuccess(validatedDonationIds, status);
        }
        setModalKey(prev => prev + 1);
    }, [onBulkValidationSuccess]);

    const handleBulkDeleteSuccess = useCallback((deletedDonationIds: string[]) => {
        if (onBulkDeleteSuccess) {
            onBulkDeleteSuccess(deletedDonationIds);
        }
        setDeleteModalKey(prev => prev + 1);
    }, [onBulkDeleteSuccess]);

    const allSelectedDeletable = useCallback(() => {
        return selectedDonations.length > 0 &&
            selectedDonations.every(id => {
                const donation = donations.find(d => d.extId === id);
                return donation && isDeletable(donation.verificationStatus);
            });
    }, [selectedDonations, donations, isDeletable]);

    if (error) {
        return <div className={styles.unavailableMessage}>Data Unavailable...Network Error</div>;
    }

    if (loading) {
        return <div className={styles.loading}>Loading donations...</div>;
    }

    if (donations.length === 0) {
        return <div className={styles.emptyMessage}>No donations found.</div>;
    }

    return (
        <div className={styles.donationsTableContainer}>
            {showActions && (
                <div className={styles.sectionHeader}>
                    <div className={styles.titleSection}>
                        <h2 className={styles.sectionTitle}>
                            {limit ? "Recent Donations" : "Donation History"}
                        </h2>
                        <div className={styles.forProfitActionButtons}>
                            {selectedDonations.length > 0 && (
                                <>
                                    <button
                                        className={styles.forProfitBulkValidateButton}
                                        onClick={() => setShowBulkValidationModal(true)}
                                    >
                                        Request Validation ({selectedDonations.length})
                                    </button>
                                    {allSelectedDeletable() && (
                                        <button
                                            className={styles.forProfitBulkDeleteButton}
                                            onClick={() => setShowBulkDeleteModal(true)}
                                        >
                                            <FaTrash/> Delete ({selectedDonations.length})
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                    {limit && onViewAll && (
                        <Link
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                onViewAll();
                            }}
                            className={styles.forProfitViewAllLink}
                        >
                            View All
                        </Link>
                    )}
                </div>
            )}

            <table className={styles.forProfitProfileTable}>
                <thead>
                <tr>
                    <th className={styles.forProfitCheckboxColumn}>
                        <div className={styles.forProfitCheckboxCell}>
                            <input
                                type="checkbox"
                                onChange={(e) => onSelectAll(e.target.checked)}
                                checked={selectedDonations.length === displayDonations.filter(d => isDeletable(d.verificationStatus)).length &&
                                    displayDonations.filter(d => isDeletable(d.verificationStatus)).length > 0}
                            />
                        </div>
                    </th>
                    <th className={styles.forProfitExpandColumn}>
                        <button
                            onClick={() => {
                                onExpandAll();
                                setAllExpanded(!allExpanded);
                            }}
                            className={styles.forProfitExpandButton}
                            title={allExpanded ? 'Collapse All' : 'Expand All'}
                        >
                            <FaChevronDown
                                className={`${styles.forProfitChevron} ${allExpanded ? styles.forProfitChevronUp : ''}`}/>
                        </button>
                    </th>
                    <th className={styles.forProfitDateColumn}>Submission Date</th>
                    <th className={styles.forProfitOrgColumn}>Organization</th>
                    <th className={styles.forProfitValueColumn}>Total Value</th>
                    <th className={styles.forProfitStatusColumn}>Status</th>
                    {limit && onDonateAgain && <th className={styles.forProfitActionColumn}>Actions</th>}
                </tr>
                </thead>
                <tbody>
                {displayDonations.map((donation) => (
                    <React.Fragment key={donation.extId}>
                        <tr className={`${styles.forProfitDonationRow} ${expandedRows.includes(donation.extId) ? styles.expanded : ''}`}>
                            <td className={styles.forProfitCheckboxCell}>
                                <input
                                    type="checkbox"
                                    checked={selectedDonations.includes(donation.extId)}
                                    onChange={(e) => onSelectDonation(donation.extId, e.target.checked)}
                                    disabled={!isDeletable(donation.verificationStatus)}
                                />
                            </td>
                            <td className={styles.forProfitExpandCell}>
                                <button
                                    onClick={() => {
                                        onExpandRow(donation.extId);
                                    }}
                                    className={styles.forProfitExpandButton}
                                    title={expandedRows.includes(donation.extId) ? 'Collapse' : 'Expand'}
                                >
                                    <FaChevronDown
                                        className={`${styles.forProfitChevron} ${expandedRows.includes(donation.extId) ? styles.forProfitChevronUp : ''}`}
                                    />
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
                            <td className={styles.forProfitVerificationCell}>
                                {getVerificationIcon(donation.verificationStatus, true)}
                            </td>
                            {limit && onDonateAgain && (
                                <td className={styles.forProfitActionCell}>
                                    <button
                                        className={styles.forProfitDonateAgainButton}
                                        onClick={() => onDonateAgain(donation)}
                                    >
                                        Donate Again
                                    </button>
                                </td>
                            )}
                        </tr>
                        {expandedRows.includes(donation.extId) && (
                            <tr className={styles.forProfitExpandedRow}>
                                <td colSpan={6}>
                                    <div className={styles.forProfitExpandedContent}>
                                        <div className={styles.forProfitVerificationInfo}>
                                            <div className={styles.forProfitDonationMetadata}>
                                                <div className={styles.forProfitEinInfo}>
                                                    <span className={styles.forProfitMetadataLabel}>EIN:</span>
                                                    <span className={styles.forProfitEinValue}>{donation.ein}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <table className={styles.forProfitNestedTable}>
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

            {showBulkValidationModal && onBulkValidationSuccess && (
                <BulkValidationModal
                    key={modalKey}
                    show={showBulkValidationModal}
                    onHide={() => setShowBulkValidationModal(false)}
                    selectedDonations={donations.filter(d => selectedDonations.includes(d.extId))}
                    onSuccess={(ids, status) => handleBulkValidationSuccess(ids, status)}
                />
            )}

            {showBulkDeleteModal && onBulkDeleteSuccess && (
                <BulkDeleteModal
                    key={deleteModalKey}
                    show={showBulkDeleteModal}
                    onHide={() => setShowBulkDeleteModal(false)}
                    selectedDonations={donations.filter(d => selectedDonations.includes(d.extId))}
                    onSuccess={handleBulkDeleteSuccess}
                />
            )}
        </div>
    );
};

/**
 * Status legend for the donations table
 */
export const StatusLegend: React.FC = () => {
    return (
        <div className={styles.desktopLegend}>
            <div className={styles.statusLegend}>
                <div className={styles.legendItem}>
                    {getVerificationIcon('VERIFIED', true)}
                </div>
                <div className={styles.legendItem}>
                    {getVerificationIcon('EMAIL_VERIFIED', true)}
                </div>
                <div className={styles.legendItem}>
                    {getVerificationIcon('SELF_VERIFIED', true)}
                </div>
                <div className={styles.legendItem}>
                    {getVerificationIcon('PENDING_EMAIL', true)}
                </div>
                <div className={styles.legendItem}>
                    {getVerificationIcon('PENDING_NONPROFIT', true)}
                </div>
                <div className={styles.legendItem}>
                    {getVerificationIcon('UNVERIFIED', true)}
                </div>
            </div>
        </div>
    );
};

/**
 * Collapsible status legend for mobile
 */
export const CollapsibleStatusLegend: React.FC = () => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className={styles.mobileLegend}>
            <div className={styles.collapsibleLegend}>
                <div
                    className={styles.legendHeader}
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <span className={styles.legendTitle}>Status Legend</span>
                    <FaChevronDown className={`${styles.legendToggle} ${isExpanded ? styles.expanded : ''}`}/>
                </div>
                <div className={`${styles.legendContent} ${isExpanded ? styles.expanded : ''}`}>
                    <div className={styles.statusLegend}>
                        <div className={styles.legendItem}>
                            {getVerificationIcon('VERIFIED', true)}
                        </div>
                        <div className={styles.legendItem}>
                            {getVerificationIcon('EMAIL_VERIFIED', true)}
                        </div>
                        <div className={styles.legendItem}>
                            {getVerificationIcon('SELF_VERIFIED', true)}
                        </div>
                        <div className={styles.legendItem}>
                            {getVerificationIcon('PENDING_EMAIL', true)}
                        </div>
                        <div className={styles.legendItem}>
                            {getVerificationIcon('PENDING_NONPROFIT', true)}
                        </div>
                        <div className={styles.legendItem}>
                            {getVerificationIcon('UNVERIFIED', true)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const renderDonationHistoryPagination = (
    currentPage: number,
    totalPages: number,
    onPageChange: (page: number) => void,
    styles: any
) => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

    // Adjust startPage if we're near the end
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(0, endPage - maxVisiblePages + 1);
    }

    // Add first page
    if (startPage > 0) {
        pages.push(
            <button
                key="0"
                onClick={() => onPageChange(0)}
                className={styles.paginationButton}
            >
                1
            </button>
        );
        if (startPage > 1) pages.push(<span key="ellipsis1">...</span>);
    }

    // Add visible pages
    for (let i = startPage; i <= endPage; i++) {
        pages.push(
            <button
                key={i}
                onClick={() => onPageChange(i)}
                className={`${styles.paginationButton} ${currentPage === i ? styles.active : ''}`}
            >
                {i + 1}
            </button>
        );
    }

    // Add last page
    if (endPage < totalPages - 1) {
        if (endPage < totalPages - 2) pages.push(<span key="ellipsis2">...</span>);
        pages.push(
            <button
                key={totalPages - 1}
                onClick={() => onPageChange(totalPages - 1)}
                className={styles.paginationButton}
            >
                {totalPages}
            </button>
        );
    }

    return pages;
}; 