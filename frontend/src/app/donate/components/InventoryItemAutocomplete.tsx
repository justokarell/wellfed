import React, { useState, useEffect, useRef } from 'react';
import styles from '@/src/styles/PostDonation.module.css';
import { InventoryItem } from '@/src/app/profile/types/InventoryItemType';
import { fetchInventoryItems } from '@/src/app/profile/services/InventoryItemsApi';

interface InventoryItemAutocompleteProps {
    value: string;
    onChange: (value: string) => void;
    onSelect: (item: InventoryItem) => void;
    placeholder?: string;
}

export const InventoryItemAutocomplete: React.FC<InventoryItemAutocompleteProps> = ({
    value,
    onChange,
    onSelect,
    placeholder = 'Enter item name'
}) => {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const loadItems = async () => {
            try {
                setLoading(true);
                const inventoryItems = await fetchInventoryItems();
                const validItems = inventoryItems.filter(item =>
                    item && item.name && item.cost && item.extId
                );
                setItems(validItems);
                setError(null);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load inventory items');
            } finally {
                setLoading(false);
            }
        };

        loadItems();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredItems = items.filter(item =>
        item?.name?.toLowerCase().includes(value.toLowerCase()) ?? false
    );

    return (
        <div ref={wrapperRef} className={styles.autocompleteWrapper}>
            <input
                type="text"
                value={value}
                onChange={(e) => {
                    onChange(e.target.value);
                    setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder={placeholder}
                className={styles.autocompleteInput}
            />
            {showDropdown && loading && (
                <div className={styles.loadingIndicator}>Loading...</div>
            )}
            {showDropdown && value && filteredItems.length > 0 && (
                <ul className={styles.dropdownList}>
                    {filteredItems.map((item) => (
                        <li
                            key={item.extId}
                            onClick={() => {
                                onSelect(item);
                                setShowDropdown(false);
                            }}
                            className={styles.dropdownItem}
                        >
                            <span>{item.name}</span>
                            <span className={styles.itemCost}>${parseFloat(item.cost).toFixed(2)}</span>
                        </li>
                    ))}
                </ul>
            )}
            {error && <div className={styles.error}>{error}</div>}
        </div>
    );
}; 