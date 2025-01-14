import { DonationItem } from './DonationItemType';

export interface DonationHistory {
    extId: string;
    ein: string;
    donationDate: string;
    exemptOrgName: string;
    totalValue: string;
    donationItems: DonationItem[];
    verificationStatus: 'UNVERIFIED' | 'PENDING' | 'MANUALLY_VERIFIED' | 'VERIFIED_BY_NONPROFIT';
}

export interface DonationHistoryResponse {
    donations: DonationHistory[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
    uniqueOrganizations: number;
    totalValue: string;
} 