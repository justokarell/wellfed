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
                placeholder="Enter item name"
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
    const [orgName, setOrgName] = useState('');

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
        setOrgName(org.name);
        setSelectedState(state || '');
    }, []);

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <div className={styles.content}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Post New Donation</h1>
                    <button
                        className={styles.submitButton}
                        onClick={handleSubmit}
                    >
                        Submit
                    </button>
                </div>

                <div className={styles.locationSection}>
                    <div className={styles.locationInputs}>
                        <div className={styles.inputGroup}>
                            <label htmlFor="ein">EIN</label>
                            <EinLookupAutocomplete onSelect={handleOrgSelect} />
                        </div>
                        <div className={styles.separator}>|</div>
                        <div className={styles.locationFields}>
                            <div className={styles.inputGroup}>
                                <label htmlFor="state">State</label>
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
                            </div>
                            <div className={styles.inputGroup}>
                                <label htmlFor="orgName">Organization Name</label>
                                <input
                                    type="text"
                                    id="orgName"
                                    value={orgName}
                                    onChange={(e) => setOrgName(e.target.value)}
                                    placeholder="Enter organization name"
                                    className={styles.locationInput}
                                />
                            </div>
                        </div>
                    </div>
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