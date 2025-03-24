import { auth } from '@/src/config/firebase';
import { PendingReceipt, PaginatedPendingReceipts } from './fetchPendingReceiptsApi';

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

export const fetchCompletedReceipts = async (
    page: number = 0,
    size: number = 10
): Promise<PaginatedPendingReceipts> => {
    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/donation-receipts/completed?page=${page}&size=${size}`;

        const response = await fetch(url, { headers });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error('Failed to fetch completed receipts');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        throw error;
    }
}; 