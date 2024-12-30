export interface DonationLocation {
  ein: string;
  name: string;
  address: string;
  nteeCdDescription: string;
  longitude: number;
  latitude: number;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

// Add new interface for the API response
export interface DonationLocationsResponse {
  organizations: DonationLocation[];
  centroid: [number, number];
} 