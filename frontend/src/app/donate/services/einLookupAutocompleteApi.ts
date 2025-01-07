import { ExemptOrgAutocompleteLookupDTO } from '../types/ExemptOrgAutocompleteLookupDTO';
import { auth } from '@/src/config/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const getAuthHeaders = async () => {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('User not authenticated');
    }

    // This will either get a fresh token or use a cached one
    const token = await user.getIdToken(true);  // true forces a refresh

    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
};

export const fetchEinSuggestions = async (ein: string): Promise<ExemptOrgAutocompleteLookupDTO[]> => {
    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/donate/ein-lookup?ein=${encodeURIComponent(ein)}`;

        const response = await fetch(url, {
            method: 'GET',
            headers,
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Response not OK:', response.status, errorText);
            throw new Error(`Network response was not ok: ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching EIN suggestions:', error);
        throw error;
    }
}; 