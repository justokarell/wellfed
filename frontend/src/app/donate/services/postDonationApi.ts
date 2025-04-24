import {auth} from '@/src/config/firebase';
import {DonationHistory} from '@/src/app/profile/types/DonationHistoryType';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface DonationLineItem {
    itemName: string;
    quantity: string;
    unitCost: string;
}

interface DonationRequest {
    ein: string;
    timeZone: string;
    lineItems: DonationLineItem[];
}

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

export const postDonation = async (
    ein: string,
    items: { itemName: string; quantity: string; costPerItem: string; }[]
): Promise<DonationHistory> => {
    try {
        const user = auth.currentUser;
        if (!user) {
            throw new Error('User not authenticated');
        }

        // Filter out incomplete rows
        const validItems = items.filter(item =>
            item.itemName &&
            item.quantity &&
            item.costPerItem &&
            item.itemName.trim() !== '' &&
            Number(item.quantity) > 0 &&
            Number(item.costPerItem) > 0
        );

        if (validItems.length === 0) {
            throw new Error('No valid items to submit');
        }

        const donationRequest: DonationRequest = {
            ein: ein,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            lineItems: validItems.map(item => ({
                itemName: item.itemName,
                quantity: item.quantity,
                unitCost: item.costPerItem
            }))
        };

        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/donate/create-donation`, {
            method: 'POST',
            headers,
            body: JSON.stringify(donationRequest)
        });

        if (!response.ok) {
            const errorJson = await response.json();
            throw new Error(errorJson.message);
        }

        // Parse and return the donation data from the response
        return await response.json();
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred');
    }
}; 