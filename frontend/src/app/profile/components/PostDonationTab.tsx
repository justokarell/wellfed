import React, {memo, useCallback, useEffect, useState} from 'react';
import {useTheme} from '@/src/context/ThemeContext';
import {useAuth} from '@/src/context/AuthContext';
import {useRouter} from 'next/router';
import Toast from '@/src/common/components/layout/Toast';
import styles from '@/src/styles/PostDonation.module.css';
import {STATES} from '@/src/common/constants/states';
import {EinLookupAutocomplete} from '@/src/app/donate/components/EinLookupAutocomplete';
import {ExemptOrgAutocompleteLookupDTO} from '@/src/app/donate/types/ExemptOrgAutocompleteLookupDTO';
import {Tooltip} from '@/src/common/components/Tooltip';
import {OrgNameLookupAutocomplete} from '@/src/app/donate/components/OrgNameLookupAutocomplete';
import {postDonation} from '@/src/app/donate/services/postDonationApi';
import {InventoryItemAutocomplete} from '@/src/app/donate/components/InventoryItemAutocomplete';
import {BusinessStatus} from '@/src/types/BusinessStatus';
import BulkValidationModal from '@/src/common/components/BulkValidationModal';
import {DonationHistory} from '../types/DonationHistoryType';
import {DonationItem as DonationHistoryItem} from '../types/DonationItemType';
import PostDonationConfirmValidationModal from './PostDonationConfirmValidationModal';

interface DonationItem {
    id: number;
    itemName: string;
    quantity: number;
    costPerItem: number;
}

interface DonationItemRowProps extends React.PropsWithChildren {
    item: DonationItem;
    onInputChange: (id: number, field: keyof DonationItem, value: string | number) => void;
}

interface PostDonationTabProps {
    ein?: string;
    name?: string;
    address?: string;
    donationItems?: DonationHistoryItem[];
    onDonationSubmitted?: () => void;
}

const DonationItemRow = memo(({item, onInputChange}: DonationItemRowProps) => (
    <tr>
        <td>
            <InventoryItemAutocomplete
                value={item.itemName}
                onChange={(value) => onInputChange(item.id, 'itemName', value)}
                onSelect={(selectedItem) => {
                    onInputChange(item.id, 'itemName', selectedItem.name);
                    onInputChange(item.id, 'costPerItem', parseFloat(selectedItem.cost));
                }}
                placeholder="Item name"
            />
        </td>
        <td>
            <input
                type="number"
                value={item.quantity || ''}
                onChange={(e) => {
                    const value = e.target.value ? Number(e.target.value) : 0;
                    onInputChange(item.id, 'quantity', value);
                }}
                placeholder="0"
                min="1"
            />
        </td>
        <td>
            <input
                type="number"
                value={item.costPerItem || ''}
                onChange={(e) => {
                    const value = e.target.value ? Number(e.target.value) : 0;
                    onInputChange(item.id, 'costPerItem', value);
                }}
                placeholder="0.00"
                step="0.01"
                min="0"
            />
        </td>
    </tr>
));

DonationItemRow.displayName = 'DonationItemRow';

const PostDonationTab: React.FC<PostDonationTabProps> = ({
                                                             ein: einProp,
                                                             name: nameProp,
                                                             address: addressProp,
                                                             donationItems,
                                                             onDonationSubmitted
                                                         }) => {
    // 1. First all the hooks from external libraries/contexts
    const {isDarkMode} = useTheme();
    const {businessStatus, loading: authLoading, currentUser} = useAuth();
    const router = useRouter();
    const {ein: einFromUrl, name: nameFromUrl, address: addressFromUrl} = router.query;

    // 2. Then all useState hooks
    const [toast, setToast] = useState<{
        message: string;
        type: 'info' | 'success' | 'error';
        isVisible: boolean;
    }>({
        message: '',
        type: 'info',
        isVisible: false
    });

    // Initialize items based on donationItems prop if available
    const [items, setItems] = useState<DonationItem[]>(() => {
        if (donationItems && donationItems.length > 0) {
            // Map donation items to the format expected by this component
            const prepopulatedItems = donationItems.map((item, index) => ({
                id: index,
                itemName: item.itemName,
                quantity: Number(item.quantity),
                costPerItem: parseFloat(item.unitCostAtDonation)
            }));

            // If we have fewer than 10 items, add empty rows to reach 10 total
            if (prepopulatedItems.length < 10) {
                const emptyRows = Array(10 - prepopulatedItems.length).fill(null).map((_, index) => ({
                    id: prepopulatedItems.length + index,
                    itemName: '',
                    quantity: 0,
                    costPerItem: 0
                }));

                return [...prepopulatedItems, ...emptyRows];
            }

            return prepopulatedItems;
        }

        // Default empty rows
        return Array(10).fill(null).map((_, index) => ({
            id: index,
            itemName: '',
            quantity: 0,
            costPerItem: 0
        }));
    });

    const [selectedState, setSelectedState] = useState('');
    const [searchOrgName, setSearchOrgName] = useState('');
    const [selectedOrgName, setSelectedOrgName] = useState(
        nameProp || (typeof nameFromUrl === 'string' ? decodeURIComponent(nameFromUrl) : '')
    );
    const [address, setAddress] = useState(
        addressProp || (typeof addressFromUrl === 'string' ? decodeURIComponent(addressFromUrl) : '')
    );
    const [ein, setEin] = useState(einProp || einFromUrl as string || '');

    // New states for modals and validation
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [submittedDonation, setSubmittedDonation] = useState<DonationHistory | null>(null);

    // 3. Then all useEffect hooks
    // Handle authentication redirect
    useEffect(() => {
        if (!authLoading && !currentUser) {
            router.replace('/login');
        }
    }, [currentUser, authLoading, router]);

    // Handle non-profit redirect without showing any content
    useEffect(() => {
        if (!authLoading && businessStatus !== null) {
            const isNonProfit = businessStatus === BusinessStatus.NON_PROFIT_VERIFIED ||
                businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED;

            if (isNonProfit) {
                router.replace('/');
            }
        }
    }, [authLoading, businessStatus, router]);

    // 4. Then all useCallback hooks
    const handleInputChange = useCallback((id: number, field: keyof DonationItem, value: string | number) => {
        setItems(prevItems => {
            const itemIndex = prevItems.findIndex(item => item.id === id);
            if (itemIndex === -1) return prevItems;

            const newItems = [...prevItems];
            newItems[itemIndex] = {
                ...newItems[itemIndex],
                [field]: value
            };
            return newItems;
        });
    }, []);

    const handleOrgSelect = useCallback((org: ExemptOrgAutocompleteLookupDTO, state?: string) => {
        setEin(org.ein);
        setSelectedOrgName(org.name);
        setAddress(org.address || '');
    }, []);

    // 5. Regular functions after all hooks
    const showToast = (message: string, type: 'info' | 'success' | 'error') => {
        setToast({message, type, isVisible: true});
        setTimeout(() => {
            setToast(prev => ({...prev, isVisible: false}));
        }, 3000);
    };

    const addNewRow = () => {
        setItems(prevItems => [
            ...prevItems,
            {
                id: prevItems.length,
                itemName: '',
                quantity: 0,
                costPerItem: 0
            }
        ]);
    };

    const validateRow = (item: DonationItem): boolean => {
        const hasAnyValue = Boolean(item.itemName || item.quantity || item.costPerItem);
        const hasAllValues = Boolean(item.itemName && item.quantity && item.costPerItem);
        return !hasAnyValue || hasAllValues;
    };

    const handleSubmit = async () => {
        try {
            // Validate EIN is selected
            if (!ein) {
                showToast('Please select an organization first, either EIN or Location.', 'error');
                return;
            }

            // Only count rows that have data (not empty rows)
            const filledRows = items.filter(item =>
                item.itemName || item.quantity || item.costPerItem
            );

            if (filledRows.length === 0) {
                showToast('Please add at least one item to donate.', 'error');
                return;
            }

            // Check for rows with item names but zero quantities/costs
            const invalidAmounts = filledRows.some(item => {
                const hasItemName = Boolean(item.itemName && item.itemName.trim());
                return hasItemName && (item.quantity <= 0 || item.costPerItem <= 0);
            });

            if (invalidAmounts) {
                showToast('Quantity and cost must be positive numbers.', 'error');
                return;
            }

            // Then check for partially filled rows
            const partiallyFilledRows = filledRows.filter(item => {
                const hasItemName = Boolean(item.itemName && item.itemName.trim());
                const hasValidQuantity = item.quantity > 0;
                const hasValidCost = item.costPerItem > 0;

                const hasAnyValue = hasItemName || item.quantity || item.costPerItem;
                const hasAllValidValues = hasItemName && hasValidQuantity && hasValidCost;

                return hasAnyValue && !hasAllValidValues;
            });

            if (partiallyFilledRows.length > 0) {
                showToast('Please fill in all fields for rows where you\'ve started entering data.', 'error');
                return;
            }

            // Submit donation
            const donationData = await postDonation(ein, items.map(item => ({
                itemName: item.itemName,
                quantity: item.quantity.toString(),
                costPerItem: item.costPerItem.toString()
            })));

            setSubmittedDonation(donationData);
            setShowConfirmationModal(true);
            
            // Notify parent component that donation was submitted
            if (onDonationSubmitted) {
                onDonationSubmitted();
            }
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Failed to submit donation',
                'error'
            );
        }
    };

    const resetForm = () => {
        setItems([
            ...Array(10).fill(null).map((_, index) => ({
                id: index,
                itemName: '',
                quantity: 0,
                costPerItem: 0
            }))
        ]);
    };

    const handleValidationConfirm = () => {
        setShowConfirmationModal(false);

        if (submittedDonation) {
            setShowValidationModal(true);
        }
    };

    const handleValidationSuccess = (donationIds: string[], status: 'PENDING_EMAIL' | 'PENDING_NONPROFIT' | 'SELF_VERIFIED') => {
        showToast('Donation validation request sent successfully!', 'success');
        setShowValidationModal(false);
        
        // Clear the form after successful validation
        resetForm();
        
        // Notify parent component that donation was validated
        if (onDonationSubmitted) {
            onDonationSubmitted();
        }
    };

    // Show loading state or nothing while we determine if they can access the page
    if (authLoading || !currentUser || businessStatus === null ||
        businessStatus === BusinessStatus.NON_PROFIT_VERIFIED ||
        businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED) {
        return (
            <div className={styles.loading}>
                <div className={styles.loadingSpinner}></div>
            </div>
        );
    }

    return (
        <div className={`${styles.content} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <div className={styles.mainLayout}>
                {/* Left Column - Organization Selection */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>
                        <span className={styles.sectionNumber}>1</span>
                        SELECT ORGANIZATION
                    </div>

                    {/* EIN Search */}
                    <div className={styles.searchSection}>
                        <h3>
                            Find by EIN (Recommended)
                            <Tooltip text="An accurate EIN ensures a match since data comes directly from the IRS."/>
                        </h3>
                        <div className={styles.einAutocompleteContainer}>
                            <EinLookupAutocomplete onSelect={handleOrgSelect}/>
                        </div>
                    </div>

                    {/* OR Divider */}
                    <div className={styles.orDivider}>
                        <span className={styles.orText}>OR</span>
                    </div>

                    {/* Location Search */}
                    <div className={styles.searchSection}>
                        <h3>
                            Find by Location
                            <Tooltip
                                text="Organizations may share names and addresses but have different EINs. Double-check the EIN on the donation map."/>
                        </h3>
                        <div className={styles.locationFields}>
                            <div className={styles.stateInputWrapper}>
                                <select
                                    id="state"
                                    value={selectedState}
                                    onChange={(e) => setSelectedState(e.target.value)}
                                    className={styles.stateInput}
                                >
                                    <option value="">Select state</option>
                                    {STATES.map(state => (
                                        <option key={state} value={state}>{state}</option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.orgNameAutocompleteContainer}>
                                <OrgNameLookupAutocomplete
                                    state={selectedState}
                                    value={searchOrgName}
                                    onChange={setSearchOrgName}
                                    onSelect={handleOrgSelect}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Selected Organization Details */}
                    <div className={styles.selectedOrgSection}>
                        <h3 className={styles.selectedOrgTitle}>Selected Organization</h3>
                        <div className={styles.readOnlyField}>
                            <label>EIN</label>
                            <input type="text" value={ein} readOnly/>
                        </div>
                        <div className={styles.readOnlyField}>
                            <label>Name</label>
                            <input type="text" value={selectedOrgName} readOnly/>
                        </div>
                        <div className={styles.readOnlyField}>
                            <label>
                                Address
                                <Tooltip
                                    text="May be null if the business address given to the IRS is unverified from the US Census Bureau for the chosen EIN."/>
                            </label>
                            <input type="text" value={address} readOnly/>
                        </div>
                    </div>
                </div>

                {/* Right Column - Donation Items */}
                <div className={styles.section}>
                    <div className={styles.sectionTitleWithButton}>
                        <div className={styles.sectionTitle}>
                            <span className={styles.sectionNumber}>2</span>
                            ITEMIZE DONATION
                        </div>
                        <button
                            className={styles.submitButton}
                            onClick={handleSubmit}
                        >
                            Submit Donation
                        </button>
                    </div>
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                            <tr>
                                <th>Item Name</th>
                                <th>Quantity</th>
                                <th>$Cost/Item</th>
                            </tr>
                            </thead>
                            <tbody>
                            {items.map((item) => (
                                <DonationItemRow
                                    key={item.id}
                                    item={item}
                                    onInputChange={handleInputChange}
                                />
                            ))}
                            </tbody>
                        </table>
                        <button
                            className={styles.addRowButton}
                            onClick={addNewRow}
                            aria-label="Add new row"
                        >
                            +
                        </button>
                    </div>
                </div>
            </div>

            {/* Validation Confirmation Modal */}
            <PostDonationConfirmValidationModal
                show={showConfirmationModal}
                onHide={() => {
                    setShowConfirmationModal(false);
                    showToast('Donation submitted successfully!', 'success');
                    resetForm();
                }}
                onConfirm={handleValidationConfirm}
            />

            {/* Bulk Validation Modal */}
            {submittedDonation && (
                <BulkValidationModal
                    show={showValidationModal}
                    onHide={() => {
                        setShowValidationModal(false);
                        resetForm();
                    }}
                    selectedDonations={submittedDonation ? [submittedDonation] : []}
                    onSuccess={handleValidationSuccess}
                />
            )}
            
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
            />
        </div>
    );
};

export default PostDonationTab; 