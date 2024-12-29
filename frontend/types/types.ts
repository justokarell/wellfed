export interface DonationLocation {
  ein: string;
  name: string;
  address: string;
  nteeCdDescription: string;
  coordinates: [number, number]; // [longitude, latitude]
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
} 