import type { DonationLocation, MapBounds, DonationLocationsResponse } from '../types/api/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const getNearbyDonationLocations = async (firebaseUid: string): Promise<DonationLocationsResponse> => {
    const response = await fetch(`${API_BASE_URL}/donation-locations/nearby/${firebaseUid}`);

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch nearby locations');
    }

    return response.json();
};

export const getDonationLocationsInBounds = async (bounds: MapBounds): Promise<DonationLocation[]> => {
    const params = new URLSearchParams({
        north: bounds.north.toString(),
        south: bounds.south.toString(),
        east: bounds.east.toString(),
        west: bounds.west.toString()
    });

    const response = await fetch(`${API_BASE_URL}/donation-locations/bounds?${params}`);

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch locations in bounds');
    }

    const data = await response.json();
    return data.organizations;
}; 