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

export interface DonationResponse {
  organizations: DonationLocation[];
  centroid: [number, number]; // [longitude, latitude]
} 