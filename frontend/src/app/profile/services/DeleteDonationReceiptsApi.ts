import {DonationHistory} from '../types/DonationHistoryType';
import {auth} from '@/src/config/firebase';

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

interface DeleteDonationReceiptsRequest {
    donations: DonationHistory[];
}

interface DeleteResponse {
    status: number;
    message?: string;
}

export const deleteDonationReceipts = async (payload: DeleteDonationReceiptsRequest): Promise<DeleteResponse> => {
    try {
        const headers = await getAuthHeaders();

        const response = await fetch(
            `${API_BASE_URL}/donation-receipts/bulk-delete`,
            {
                method: 'POST',
                headers,
                body: JSON.stringify(payload)
            }
        );

        const data = await response.json().catch(() => ({}));

        return {
            status: response.status,
            message: data.message || 'An error occurred while deleting receipts'
        };
    } catch (error) {
        return {
            status: 500,
            message: 'Failed to connect to the server'
        };
    }
}; 