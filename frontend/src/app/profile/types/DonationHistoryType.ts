import { DonationItem } from './DonationItemType';

export interface DonationHistory {
    extId: string;
    ein: string;
    donationDate: string;
    exemptOrgName: string;
    totalValue: string;
    donationItems: DonationItem[];
    verificationStatus: 'UNVERIFIED' | 'VERIFIED';
}

export interface DonationHistoryResponse {
    donations: DonationHistory[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
    uniqueOrganizations: number;
    totalValue: string;
} 