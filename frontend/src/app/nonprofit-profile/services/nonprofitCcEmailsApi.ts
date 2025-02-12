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

export const fetchNonprofitCcList = async (): Promise<string[]> => {
    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/profile/nonprofit-cc-list`;

        const response = await fetch(url, { headers });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Failed to fetch CC list');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        throw error;
    }
};

export const updateNonprofitCcList = async (ccEmails: string[]): Promise<void> => {
    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/profile/update-nonprofit-cc-list`;

        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(ccEmails)
        });

        if (!response.ok) {
            const errorJson = await response.json();
            throw new Error(errorJson.message || 'Failed to update CC list');
        }
    } catch (error) {
        throw error;
    }
}; 