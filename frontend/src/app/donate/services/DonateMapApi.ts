import type { DonationLocation, MapBounds, DonationLocationsResponse } from '@/src/types/api/types';
import { auth } from '@/src/config/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const CACHE_KEY_NEARBY = 'nearbyLocations';
const CACHE_EXPIRY = 1000 * 60 * 30; // 30 minutes

interface CachedData {
    data: any;
    timestamp: number;
}

const isCacheValid = (timestamp: number): boolean => {
    return Date.now() - timestamp < CACHE_EXPIRY;
};

const getAuthHeaders = async () => {
    // Force token refresh if needed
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

export const getNearbyDonationLocations = async (userId: string) => {
    // Add auth headers here too
    const headers = await getAuthHeaders();

    // Check cache first
    const cached = localStorage.getItem(CACHE_KEY_NEARBY);
    if (cached) {
        const parsedCache: CachedData = JSON.parse(cached);
        if (isCacheValid(parsedCache.timestamp)) {
            return parsedCache.data;
        }
        // Clear expired cache
        localStorage.removeItem(CACHE_KEY_NEARBY);
    }

    // If no valid cache, fetch from API
    const response = await fetch(`${API_BASE_URL}/donation-locations/nearby/${userId}`, {
        headers  // Add the headers here
    });
    if (!response.ok) {
        throw new Error(await response.text());
    }
    const data = await response.json();

    // Cache the results
    localStorage.setItem(CACHE_KEY_NEARBY, JSON.stringify({
        data,
        timestamp: Date.now()
    }));

    return data;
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