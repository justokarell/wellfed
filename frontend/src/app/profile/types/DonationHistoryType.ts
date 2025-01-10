import { DonationItem } from './DonationItemType';

export interface DonationHistory {
    extId: string;
    donationDate: string;
    exemptOrgName: string;
    totalValue: string;
    donationItems: DonationItem[];
}

export interface DonationHistoryResponse {
    donations: DonationHistory[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
    uniqueOrganizations: number;
    totalValue: string;
} 