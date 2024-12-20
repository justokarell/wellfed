export interface DonationLocation {
  id: number;
  name: string;
  position: [number, number]; // [longitude, latitude]
  address: string;
  type: 'Community Fridge' | 'Food Bank' | 'Donation Center';
} 