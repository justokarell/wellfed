import {auth} from '@/src/config/firebase';
import {UserAutocompleteLookupDTO} from '../types/UserAutocompleteLookupDTO';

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

export const createBackendUser = async (userData: {
    firebaseUid: string;
    email: string | null;
    displayName: string | null;
    emailVerified: boolean;
    street: string;
    city: string;
    state: string;
    zip: string;
    ein?: string;
    phone?: string;
    nonProfitCcEmails?: string[];
}) => {
    const response = await fetch(`${API_BASE_URL}/users/create`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
    });

    if (!response.ok) {
        const errorData = await response.json();
        const error = new Error(errorData.message || 'Failed to create user');
        // Add response information to the error object
        (error as any).response = {
            status: response.status,
            data: errorData
        };
        throw error;
    }

    return response.json();
};

export const getUserBusinessDetails = async () => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/users/business-details`, {
        method: 'GET',
        headers,
        credentials: 'include'
    });

    if (!response.ok) {
        const errorData = await response.json();
        const error = new Error(errorData.message || 'Failed to fetch user details');
        (error as any).response = {
            status: response.status,
            data: errorData
        };
        throw error;
    }

    return response.json();
};

export const fetchUserEinSuggestions = async (ein: string): Promise<UserAutocompleteLookupDTO[]> => {
    try {
        const headers = await getAuthHeaders();
        const url = `${API_BASE_URL}/users/ein-lookup?ein=${encodeURIComponent(ein)}`;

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