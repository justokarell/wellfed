import { DonationHistoryResponse } from '../types/DonationHistoryType';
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

interface DateRange {
    startDate?: string;
    endDate?: string;
    timezone?: string;
}

export const downloadDonationHistory = async (dateRange?: DateRange) => {
    try {
        const headers = await getAuthHeaders();
        let url = `${API_BASE_URL}/profile/donation-history-download`;

        if (dateRange?.startDate || dateRange?.endDate) {
            const params = new URLSearchParams();
            if (dateRange.startDate) params.append('startDate', dateRange.startDate);
            if (dateRange.endDate) params.append('endDate', dateRange.endDate);
            params.append('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
            url += `?${params.toString()}`;
        }

        const response = await fetch(url, { headers });

        if (!response.ok) {
            const errorJson = await response.json();
            throw new Error(errorJson.message);
        }

        // Get filename from Content-Disposition header or use default
        const contentDisposition = response.headers.get('Content-Disposition');
        const filename = contentDisposition?.split('filename=')[1]?.replace(/"/g, '') || 'donation_history.zip';

        // Create blob from response and download
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred');
    }
}; 