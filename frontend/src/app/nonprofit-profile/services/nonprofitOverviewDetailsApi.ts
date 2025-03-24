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

interface NonProfitProfileOverviewDTO {
    ccList: Set<string>;
    donationInstructions: string;
    currentlyAcceptingDonations: boolean;
}

export const fetchNonprofitOverviewDetails = async (): Promise<NonProfitProfileOverviewDTO> => {
    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/profile/nonprofit-overview-details`;

        const response = await fetch(url, { headers });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Failed to fetch Non-Profit overview details');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        throw error;
    }
};

export const updateNonprofitOverviewDetails = async (
    ccEmails: string[], 
    donationInstructions: string,
    currentlyAcceptingDonations: boolean
): Promise<void> => {
    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/profile/update-nonprofit-overview-details`;

        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                ccList: ccEmails,
                donationInstructions,
                currentlyAcceptingDonations
            })
        });

        if (!response.ok) {
            const errorJson = await response.json();
            throw new Error(errorJson.message || 'Failed to update profile details');
        }
    } catch (error) {
        throw error;
    }
}; 