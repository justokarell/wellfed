import React, { useState, useCallback, memo, useEffect } from 'react';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import { useTheme } from '@/src/context/ThemeContext';
import { useAuth } from '@/src/context/AuthContext';
import { useRouter } from 'next/router';
import Toast from '@/src/common/components/layout/Toast';
import styles from '@/src/styles/PostDonation.module.css';
import { STATES } from '@/src/common/constants/states';
import { EinLookupAutocomplete } from '@/src/app/donate/components/EinLookupAutocomplete';
import { ExemptOrgAutocompleteLookupDTO } from '@/src/app/donate/types/ExemptOrgAutocompleteLookupDTO';
import { Tooltip } from '@/src/common/components/Tooltip';

interface DonationItem {
    id: number;
    itemName: string;
    quantity: string;
    costPerItem: string;
}

interface DonationItemRowProps {
    item: DonationItem;
    onInputChange: (id: number, field: keyof DonationItem, value: string) => void;
}

const DonationItemRow = memo(({ item, onInputChange }: DonationItemRowProps) => (
    <tr>
        <td>
            <input
                type="text"
                value={item.itemName}
                onChange={(e) => onInputChange(item.id, 'itemName', e.target.value)}
                placeholder="Item"
            />
        </td>
        <td>
            <input
                type="number"
                value={item.quantity}
                onChange={(e) => onInputChange(item.id, 'quantity', e.target.value)}
                placeholder="0"
                min="1"
            />
        </td>
        <td>
            <input
                type="number"
                value={item.costPerItem}
                onChange={(e) => onInputChange(item.id, 'costPerItem', e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
            />
        </td>
    </tr>
));

DonationItemRow.displayName = 'DonationItemRow';

const PostDonation: React.FC = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading } = useAuth();
    const router = useRouter();
    const [toast, setToast] = useState<{
        message: string;
        type: 'info' | 'success' | 'error';
        isVisible: boolean;
    }>({
        message: '',
        type: 'info',
        isVisible: false
    });

    const [items, setItems] = useState<DonationItem[]>([
        ...Array(10).fill(null).map((_, index) => ({
            id: index,
            itemName: '',
            quantity: '',
            costPerItem: ''
        }))
    ]);

    const [selectedState, setSelectedState] = useState('');
    const [searchOrgName, setSearchOrgName] = useState('');
    const [selectedOrgName, setSelectedOrgName] = useState('');
    const [address, setAddress] = useState('');
    const [ein, setEin] = useState('');

    const showToast = (message: string, type: 'info' | 'success' | 'error') => {
        setToast({ message, type, isVisible: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, isVisible: false }));
        }, 3000);
    };

    const handleInputChange = useCallback((id: number, field: keyof DonationItem, value: string) => {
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

    useEffect(() => {
        if (!authLoading && !currentUser) {
            router.replace('/login');
        }
    }, [currentUser, authLoading, router]);

    // Show loading screen if user is not logged in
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

    const addNewRow = () => {
        setItems(prevItems => [
            ...prevItems,
            {
                id: prevItems.length,
                itemName: '',
                quantity: '',
                costPerItem: ''
            }
        ]);
    };

    const validateRow = (item: DonationItem): boolean => {
        const hasAnyValue = Boolean(item.itemName || item.quantity || item.costPerItem);
        const hasAllValues = Boolean(item.itemName && item.quantity && item.costPerItem);
        return !hasAnyValue || hasAllValues;
    };

    const handleSubmit = () => {
        // Only count rows that have data (not empty rows)
        const filledRows = items.filter(item => item.itemName || item.quantity || item.costPerItem);
        if (filledRows.length === 0) {
            showToast('Please add at least one item to donate.', 'error');
            return;
        }

        // Check for positive numbers
        const invalidAmounts = filledRows.some(item =>
            Number(item.quantity) <= 0 || Number(item.costPerItem) <= 0
        );
        if (invalidAmounts) {
            showToast('Quantity and cost must be positive amounts.', 'error');
            return;
        }

        // Make sure all rows have data
        const invalidRows = items.filter(item => !validateRow(item));
        if (invalidRows.length > 0) {
            showToast('Please fill in all fields for rows where you\'ve started entering data.', 'error');
            return;
        }

        // TODO: Implement submission logic
        console.log('Submitting items:', items);
        showToast('Donation items submitted successfully!', 'success');
    };

    const handleOrgSelect = useCallback((org: ExemptOrgAutocompleteLookupDTO, state?: string) => {
        console.log('Selected organization:', org);
        setEin(org.ein);
        setSelectedOrgName(org.name);
        setAddress(org.address || '');
    }, []);

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <div className={styles.content}>
                <h1 className={styles.title}>Post New Donation</h1>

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
                                <Tooltip text="An accurate EIN ensures a match since data comes directly from the IRS." />
                            </h3>
                            <EinLookupAutocomplete onSelect={handleOrgSelect} />
                        </div>

                        {/* OR Divider */}
                        <div className={styles.orDivider}>
                            <span className={styles.orText}>OR</span>
                        </div>

                        {/* Location Search */}
                        <div className={styles.searchSection}>
                            <h3>
                                Find by Location
                                <Tooltip text="Organizations may share names and addresses but have different EINs. Double-check the EIN on the donation map." />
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
                                <input
                                    type="text"
                                    id="orgName"
                                    value={searchOrgName}
                                    onChange={(e) => setSearchOrgName(e.target.value)}
                                    placeholder="Enter organization name"
                                    className={styles.locationInput}
                                />
                            </div>
                        </div>

                        {/* Selected Organization Details */}
                        <div className={styles.selectedOrgSection}>
                            <h3 className={styles.selectedOrgTitle}>Selected Organization</h3>
                            <div className={styles.readOnlyField}>
                                <label>EIN</label>
                                <input type="text" value={ein} readOnly />
                            </div>
                            <div className={styles.readOnlyField}>
                                <label>Name</label>
                                <input type="text" value={selectedOrgName} readOnly />
                            </div>
                            <div className={styles.readOnlyField}>
                                <label>
                                    Address
                                    <Tooltip text="May be null if the business address given to the IRS is unverified from the US Census Bureau for the chosen EIN." />
                                </label>
                                <input type="text" value={address} readOnly />
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Donation Items */}
                    <div className={styles.section}>
                        <div className={styles.sectionTitle}>
                            <span className={styles.sectionNumber}>2</span>
                            ITEMIZE DONATION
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

                {/* Submit Button */}
                <div className={styles.submitButtonContainer}>
                    <button
                        className={styles.submitButton}
                        onClick={handleSubmit}
                    >
                        Submit Donation
                    </button>
                </div>
            </div>
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
            />
            <Footer />
        </div>
    );
};

export default PostDonation; 