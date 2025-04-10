import {useState} from 'react';
import {updateInventoryItems} from '../services/InventoryItemsApi';
import styles from '@/src/styles/UserProfile.module.css';
import {InventoryItem} from '@/src/app/profile/types/InventoryItemType';

interface InventoryTabProps {
    items: InventoryItem[];
    loading: boolean;
    error: string | null;
    onUpdate: (items: InventoryItem[]) => void;
}

const InventoryTab: React.FC<InventoryTabProps> = ({
    items = [],
    loading = false,
    error = null,
    onUpdate
}) => {
    const [editedItems, setEditedItems] = useState<InventoryItem[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [toast, setToast] = useState<{
        message: string;
        type: 'success' | 'error';
        isVisible: boolean;
    }>({
        message: '',
        type: 'success',
        isVisible: false
    });
    const [sortConfig, setSortConfig] = useState<{
        key: 'name' | 'cost';
        direction: 'asc' | 'desc' | null;
    }>({
        key: 'name',
        direction: 'asc'
    });

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type, isVisible: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, isVisible: false }));
        }, 3000);
    };

    const handleEdit = () => {
        setEditedItems([...items]); // Create a copy for editing
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditedItems([]); // Clear edited items
    };

    const hasValidDecimals = (value: string): boolean => {
        const decimalParts = value.split('.');
        return decimalParts.length === 1 || // No decimal point
            (decimalParts.length === 2 && decimalParts[1].length <= 2); // Max 2 decimal places
    };

    const validateItems = (items: InventoryItem[]): boolean => {
        return items.every(item => {
            const cost = parseFloat(item.cost);
            return item.name.trim() !== '' &&
                !isNaN(cost) &&
                cost >= 0 &&
                hasValidDecimals(item.cost);
        });
    };

    const handleSubmit = async () => {
        if (!validateItems(editedItems)) {
            showToast('All items must have a name and a valid cost (max 2 decimal places)', 'error');
            return;
        }

        try {
            setIsProcessing(true);
            await updateInventoryItems(editedItems);
            onUpdate(editedItems);
            setIsEditing(false);
            setEditedItems([]);
            showToast('Inventory updated successfully!', 'success');
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Failed to update inventory',
                'error'
            );
        } finally {
            setIsProcessing(false);
        }
    };

    const handleItemChange = (extId: string, field: keyof InventoryItem, value: string) => {
        if (field === 'cost') {
            // Only allow valid decimal numbers
            if (value !== '' && !/^\d*\.?\d{0,2}$/.test(value)) {
                return;
            }
        }

        setEditedItems(prev =>
            prev.map(item =>
                item.extId === extId
                    ? { ...item, [field]: value }
                    : item
            )
        );
    };

    const handleSort = (key: 'name' | 'cost') => {
        if (isEditing) return; // Don't allow sorting while editing

        let direction: 'asc' | 'desc' | null = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = null;
        }
        setSortConfig({ key, direction });
    };

    const getSortedItems = () => {
        // During edit mode, just return the edited items without sorting
        if (isEditing) return editedItems;

        // Only sort when not in edit mode
        const itemsToSort = items;
        if (!sortConfig.direction) return itemsToSort;

        return [...itemsToSort].sort((a, b) => {
            if (sortConfig.key === 'name') {
                return sortConfig.direction === 'asc'
                    ? a.name.localeCompare(b.name)
                    : b.name.localeCompare(a.name);
            } else {
                const costA = parseFloat(a.cost);
                const costB = parseFloat(b.cost);
                return sortConfig.direction === 'asc'
                    ? costA - costB
                    : costB - costA;
            }
        });
    };

    const getSortIcon = (key: 'name' | 'cost') => {
        if (sortConfig.key !== key || !sortConfig.direction) {
            return (
                <svg className={styles.sortIcon} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M7 3L4 6h8L9 3H7zM4 10l3 3h2l3-3H4z" />
                </svg>
            );
        }
        return sortConfig.direction === 'asc' ? (
            <svg className={styles.sortIcon} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4 10l4-4 4 4H4z" />
            </svg>
        ) : (
            <svg className={styles.sortIcon} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4 6l4 4 4-4H4z" />
            </svg>
        );
    };

    const handleAddItem = () => {
        const newItem: InventoryItem = {
            extId: `temp-${Date.now()}`, // Temporary ID for new items
            name: '',
            cost: '0.00'
        };
        setEditedItems(prev => [...prev, newItem]);
    };

    const handleDelete = (extId: string) => {
        setEditedItems(prev => prev.filter(item => item.extId !== extId));
    };

    const getInputValidationStyle = (value: string, type: 'name' | 'cost'): string => {
        if (type === 'name' && value.trim() === '') {
            return styles.invalidInput;
        }
        if (type === 'cost') {
            const cost = parseFloat(value);
            if (isNaN(cost) ||
                cost < 0 ||
                !hasValidDecimals(value)) {
                return styles.invalidInput;
            }
        }
        return '';
    };

    if (loading) {
        return <div className={styles.loading}>Loading inventory...</div>;
    }

    if (error) {
        return <div className={styles.unavailableMessage}>Data Unavailable...Network Error</div>;
    }

    return (
        <div className={styles.forProfitInventoryContainer}>
            {toast.isVisible && (
                <div className={`${styles.toast} ${styles[toast.type]}`}>
                    {toast.message}
                </div>
            )}
            <div className={styles.forProfitInventoryHeader}>
                <h2 className={styles.sectionTitle}>Inventory Items</h2>
                <div className={styles.forProfitActionButtons}>
                    {!isEditing ? (
                        <button onClick={handleEdit} className={styles.forProfitEditButton}>
                            Edit
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={handleAddItem}
                                className={styles.forProfitAddButton}
                                disabled={isProcessing}
                            >
                                Add
                            </button>
                            <button
                                onClick={handleCancel}
                                className={styles.forProfitCancelButton}
                                disabled={isProcessing}
                            >
                                Cancel
                            </button>
                            <div className={styles.forProfitSubmitWrapper}>
                                <button
                                    onClick={handleSubmit}
                                    className={styles.forProfitSubmitButton}
                                    disabled={isProcessing}
                                >
                                    Submit
                                </button>
                                {isProcessing && (
                                    <div className={styles.spinner}></div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
            {!isEditing && items.length === 0 ? (
                <p className={styles.emptyMessage}>No inventory items found.</p>
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.forProfitProfileTable}>
                        <thead>
                            <tr>
                                <th
                                    onClick={() => handleSort('name')}
                                    className={`${styles.sortableHeader} ${isEditing ? styles.disabled : ''}`}
                                >
                                    Item Name {!isEditing && getSortIcon('name')}
                                </th>
                                <th
                                    onClick={() => handleSort('cost')}
                                    className={`${styles.sortableHeader} ${isEditing ? styles.disabled : ''}`}
                                >
                                    Unit Cost {!isEditing && getSortIcon('cost')}
                                </th>
                                {isEditing && <th></th>}
                            </tr>
                        </thead>
                        <tbody>
                            {getSortedItems().map((item) => (
                                <tr key={item.extId}>
                                    <td>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={item.name}
                                                onChange={(e) => handleItemChange(item.extId, 'name', e.target.value)}
                                                className={`${styles.editInput} ${getInputValidationStyle(item.name, 'name')}`}
                                                placeholder="Item name"
                                            />
                                        ) : (
                                            item.name
                                        )}
                                    </td>
                                    <td>
                                        {isEditing ? (
                                            <input
                                                type="number"
                                                value={item.cost}
                                                onChange={(e) => handleItemChange(item.extId, 'cost', e.target.value)}
                                                className={`${styles.editInput} ${getInputValidationStyle(item.cost, 'cost')}`}
                                                step="0.01"
                                                min="0"
                                                placeholder="Cost"
                                            />
                                        ) : (
                                            `$${item.cost}`
                                        )}
                                    </td>
                                    {isEditing && (
                                        <td className={styles.deleteCell}>
                                            <button
                                                onClick={() => handleDelete(item.extId)}
                                                className={styles.deleteButton}
                                                disabled={isProcessing}
                                                title="Delete Item"
                                            >
                                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                                    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z" />
                                                    <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z" />
                                                </svg>
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default InventoryTab; 