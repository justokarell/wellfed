import { auth } from '@/src/config/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface PendingReceipt {
    extId: string;
    donationDate: string;
    donorName: string;
    totalValue: number;
    receiptFormUrl: string;
    receiptToken: string;
}

export interface PaginatedPendingReceipts {
    receipts: PendingReceipt[];
    currentPage: number;
    totalPages: number;
    totalElements: number;
}

const getAuthHeaders = async () => {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('User not authenticated');
    }

    const token = await user.getIdToken(true);
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
};

export const fetchPendingReceipts = async (
    page: number = 0,
    size: number = 10
): Promise<PaginatedPendingReceipts> => {
    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/donation-receipts/pending?page=${page}&size=${size}`;

        const response = await fetch(url, { headers });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error('Failed to fetch pending receipts');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        throw error;
    }
}; 