import { useState, useEffect } from 'react';
import { fetchInventoryItems } from './services/InventoryItemsApi';
import { InventoryItem } from './types/InventoryItemType';
import InventoryTab from './components/InventoryTab';
import styles from '@/src/styles/Profile.module.css';
// ... other imports

export const ProfilePage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [inventoryError, setInventoryError] = useState<string | null>(null);

    // Load inventory data when profile page mounts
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

    const handleInventoryUpdate = (updatedItems: InventoryItem[]) => {
        const sortedItems = [...updatedItems].sort((a, b) => a.name.localeCompare(b.name));
        setInventoryItems(sortedItems);
    };

    return (
        <div className={styles.container}>
            {/* ... tabs navigation ... */}
            {activeTab === 'inventory' && (
                <InventoryTab
                    items={inventoryItems}
                    loading={inventoryLoading}
                    error={inventoryError}
                    onUpdate={handleInventoryUpdate}
                />
            )}
            {/* ... other tabs ... */}
        </div>
    );
}; 