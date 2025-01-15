import { DonationHistory } from '../types/DonationHistoryType';
import { auth } from '@/src/config/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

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

interface ValidateDonationReceiptsRequest {
    donations: DonationHistory[];
    recipientEmail: string;
    donorEmail: string;
    recipientExtId: string;
}

interface ValidationResponse {
    status: number;
    message?: string;
}

export const validateDonationReceipts = async (request: ValidateDonationReceiptsRequest): Promise<ValidationResponse> => {
    console.log('Starting validation request with:', request);
    try {
        const headers = await getAuthHeaders();
        console.log('Headers:', headers);

        const response = await fetch(
            `${API_BASE_URL}/donation-receipts/bulk-validate`,
            {
                method: 'POST',
                headers,
                body: JSON.stringify(request)
            }
        );

        console.log('Response status:', response.status);

        const data = await response.json().catch(() => ({}));

        return {
            status: response.status,
            message: data.message || 'An error occurred while validating donations'
        };
    } catch (error) {
        console.error('Validation request failed:', error);
        return {
            status: 500,
            message: 'Failed to connect to the server'
        };
    }
};