export interface DonationLocation {
  ein: string;
  name: string;
  address: string;
  nteeCdDescription: string;
  longitude: number;
  latitude: number;
  wellFedUser: boolean;
  currentlyAcceptingDonations: boolean;
  donationInstructions: string | null;
  availabilityInfo: string | null;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface BoundingBox {
  west: number;   // min longitude
  south: number;  // min latitude
  east: number;   // max longitude
  north: number;  // max latitude
}

// Add new interface for the API response
export interface DonationLocationsResponse {
  organizations: DonationLocation[];
  boundingBox: BoundingBox;
  userCoordinates?: [number, number]; // [longitude, latitude]
} 