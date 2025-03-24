import { ExemptOrgAutocompleteLookupDTO } from '../types/ExemptOrgAutocompleteLookupDTO';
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

export const fetchOrgSuggestions = async (
    state: string,
    name: string
): Promise<ExemptOrgAutocompleteLookupDTO[]> => {
    if (!state) {
        throw new Error('State must be selected');
    }

    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/donate/organization-lookup?state=${encodeURIComponent(state)}&name=${encodeURIComponent(name)}`;

        const response = await fetch(url, {
            method: 'GET',
            headers,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Network response was not ok: ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        throw error;
    }
}; 