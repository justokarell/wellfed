export interface DonationItem {
    itemName: string;
    quantity: number;
    unitCostAtDonation: string;
}

export interface DonationItemsResponse {
    items: DonationItem[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
} 