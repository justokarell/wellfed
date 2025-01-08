import { useEffect, useState } from 'react';
import { fetchInventoryItems, updateInventoryItems } from '../services/InventoryItemsApi';
import styles from '@/src/styles/Profile.module.css';
import { InventoryItem } from '@/src/app/profile/types/InventoryItemType';

const InventoryTab: React.FC = () => {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [editedItems, setEditedItems] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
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
        direction: null
    });
    const [isProcessing, setIsProcessing] = useState(false);

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type, isVisible: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, isVisible: false }));
        }, 3000);
    };

    useEffect(() => {
        const loadInventory = async () => {
            try {
                const data = await fetchInventoryItems();
                setItems(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load inventory');
            } finally {
                setLoading(false);
            }
        };

        loadInventory();
    }, []);

    const handleEdit = () => {
        setEditedItems([...items]); // Create a copy for editing
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditedItems([]); // Clear edited items
    };

    const handleSubmit = async () => {
        try {
            setIsProcessing(true);
            await updateInventoryItems(editedItems);
            setItems(editedItems);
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
        const itemsToSort = isEditing ? editedItems : items;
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

    if (loading) {
        return <div className={styles.loading}>Loading inventory...</div>;
    }

    if (error) {
        return <div className={styles.error}>{error}</div>;
    }

    return (
        <div className={styles.inventoryContainer}>
            {toast.isVisible && (
                <div className={`${styles.toast} ${styles[toast.type]}`}>
                    {toast.message}
                </div>
            )}
            <div className={styles.inventoryHeader}>
                <h2 className={styles.sectionTitle}>Inventory Items</h2>
                <div className={styles.actionButtons}>
                    {!isEditing ? (
                        <button onClick={handleEdit} className={styles.editButton}>
                            Edit
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={handleAddItem}
                                className={styles.addButton}
                                disabled={isProcessing}
                            >
                                Add Item
                            </button>
                            <button
                                onClick={handleCancel}
                                className={styles.cancelButton}
                                disabled={isProcessing}
                            >
                                Cancel
                            </button>
                            <div className={styles.submitWrapper}>
                                <button
                                    onClick={handleSubmit}
                                    className={styles.submitButton}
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
            {items.length === 0 ? (
                <p className={styles.emptyMessage}>No inventory items found.</p>
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.inventoryTable}>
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
                                                className={styles.editInput}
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
                                                className={styles.editInput}
                                                step="0.01"
                                                min="0"
                                            />
                                        ) : (
                                            `$${item.cost}`
                                        )}
                                    </td>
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