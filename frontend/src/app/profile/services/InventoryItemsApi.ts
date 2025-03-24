import { InventoryItem } from '@/src/app/profile/types/InventoryItemType';
import { auth } from '@/src/config/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const getAuthHeaders = async () => {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('User not authenticated');
    }

    const token = await user.getIdToken(false);

    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
};

export const fetchInventoryItems = async (): Promise<InventoryItem[]> => {
    try {
        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/profile/inventory-list`, {
            headers
        });

        if (!response.ok) {
            const errorJson = await response.json();
            throw new Error(errorJson.message);
        }

        return await response.json();
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred');
    }
};

export const updateInventoryItems = async (items: InventoryItem[]): Promise<void> => {
    try {
        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/profile/update-inventory`, {
            method: 'POST',
            headers,
            body: JSON.stringify(items)
        });

        if (!response.ok) {
            const errorJson = await response.json();
            throw new Error(errorJson.message);
        }
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred');
    }
}; 