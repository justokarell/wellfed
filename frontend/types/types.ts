export interface DonationLocation {
  id: number;
  name: string;
  position: [number, number]; // [latitude, longitude]
  address: string;
  type: 'Community Fridge' | 'Food Bank' | 'Donation Center';
} 