import { DonationItem } from './DonationItemType';

export interface DonationHistory {
    extId: string;
    donationDate: string;
    exemptOrgName: string;
    totalValue: string;
    donationItems: DonationItem[] | null;
}

export interface DonationHistoryResponse {
    donations: DonationHistory[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
    uniqueOrganizations: number;
} 