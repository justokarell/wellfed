import type { DonationLocation, MapBounds, DonationLocationsResponse } from '../types/api/types';
import { auth } from '@/src/config/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const getAuthHeaders = async () => {
    const token = await auth.currentUser?.getIdToken();
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
};

export const getNearbyDonationLocations = async (firebaseUid: string): Promise<DonationLocationsResponse> => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/donation-locations/nearby/${firebaseUid}`, {
        headers
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch nearby locations');
    }

    return response.json();
};

export const getDonationLocationsInBounds = async (bounds: MapBounds): Promise<DonationLocation[]> => {
    const headers = await getAuthHeaders();
    const params = new URLSearchParams({
        north: bounds.north.toString(),
        south: bounds.south.toString(),
        east: bounds.east.toString(),
        west: bounds.west.toString()
    });

    const response = await fetch(`${API_BASE_URL}/donation-locations/bounds?${params}`, {
        headers
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch locations in bounds');
    }

    const data = await response.json();
    return data.organizations;
}; 