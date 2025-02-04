import { DonationItem } from './DonationItemType';

export interface DonationHistory {
    extId: string;
    ein: string;
    donationDate: string;
    exemptOrgName: string;
    totalValue: string;
    donationItems: DonationItem[];
    verificationStatus: 'UNVERIFIED' | 'PENDING_EMAIL' | 'PENDING_NONPROFIT' | 'MANUALLY_VERIFIED' | 'VERIFIED_BY_NONPROFIT' | 'VERIFIED_BY_EMAIL';
}

export interface DonationHistoryResponse {
    donations: DonationHistory[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
    uniqueOrganizations: number;
    totalValue: string;
} 