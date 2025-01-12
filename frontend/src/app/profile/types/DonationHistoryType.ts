import { DonationItem } from './DonationItemType';

export interface DonationHistory {
    extId: string;
    donationDate: string;
    exemptOrgName: string;
    totalValue: string;
    donationItems: DonationItem[];
    verificationStatus: 'UNVERIFIED' | 'MANUALLY_VERIFIED' | 'VERIFIED_BY_NONPROFIT';
}

export interface DonationHistoryResponse {
    donations: DonationHistory[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
    uniqueOrganizations: number;
    totalValue: string;
} 