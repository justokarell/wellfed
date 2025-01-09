import { DonationHistoryResponse } from '../types/DonationHistoryType';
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

export const fetchDonationHistory = async (
    page: number = 0,
    size: number = 10
): Promise<DonationHistoryResponse> => {
    try {
        const headers = await getAuthHeaders();
        const response = await fetch(
            `${API_BASE_URL}/profile/donation-history?page=${page}&size=${size}`,
            { headers }
        );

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