import React, { useState, useEffect } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { useTheme } from '@/src/context/ThemeContext';
import nonprofitStyles from '@/src/styles/NonProfitProfile.module.css';
import NonProfitProfileSidebar from './NonProfitProfileSidebar';
import { PendingReceipts } from '@/src/app/nonprofit-profile/components/PendingReceipts';
import { CompletedReceipts } from '@/src/app/nonprofit-profile/components/CompletedReceipts';
import { fetchPendingReceipts, PaginatedPendingReceipts } from '@/src/app/nonprofit-profile/services/fetchPendingReceiptsApi';
import { fetchCompletedReceipts } from '@/src/app/nonprofit-profile/services/fetchCompletedReceiptsApi';
import { BusinessStatus } from '@/src/types/BusinessStatus';

const NonProfitProfile: React.FC = () => {
    const { currentUser, businessStatus } = useAuth();
    const { isDarkMode } = useTheme();
    const [activeTab, setActiveTab] = useState('overview');
    
    // Pending Receipts State
    const [pendingReceipts, setPendingReceipts] = useState<PaginatedPendingReceipts | null>(null);
    const [pendingPage, setPendingPage] = useState(0);
    const [pendingLoading, setPendingLoading] = useState(true);
    const [pendingError, setPendingError] = useState<string | null>(null);

    // Completed Receipts State
    const [completedReceipts, setCompletedReceipts] = useState<PaginatedPendingReceipts | null>(null);
    const [completedPage, setCompletedPage] = useState(0);
    const [completedLoading, setCompletedLoading] = useState(true);
    const [completedError, setCompletedError] = useState<string | null>(null);

    // Load pending receipts
    useEffect(() => {
        const loadPendingReceipts = async () => {
            setPendingLoading(true);
            try {
                const data = await fetchPendingReceipts(pendingPage, 10);
                setPendingReceipts(data);
            } catch (err) {
                setPendingError('Failed to load pending receipts');
            } finally {
                setPendingLoading(false);
            }
        };

        loadPendingReceipts();
    }, [pendingPage]);

    // Load completed receipts
    useEffect(() => {
        const loadCompletedReceipts = async () => {
            setCompletedLoading(true);
            try {
                const data = await fetchCompletedReceipts(completedPage, 10);
                setCompletedReceipts(data);
            } catch (err) {
                setCompletedError('Failed to load completed receipts');
            } finally {
                setCompletedLoading(false);
            }
        };

        loadCompletedReceipts();
    }, [completedPage]);

    const handlePendingPageChange = (page: number) => {
        setPendingPage(page);
    };

    const handleCompletedPageChange = (page: number) => {
        setCompletedPage(page);
    };

    const formatMemberSince = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'pending':
                return (
                    <PendingReceipts
                        paginatedData={pendingReceipts}
                        currentPage={pendingPage}
                        isLoading={pendingLoading}
                        error={pendingError}
                        onPageChange={handlePendingPageChange}
                    />
                );
            case 'completed':
                return (
                    <CompletedReceipts
                        paginatedData={completedReceipts}
                        currentPage={completedPage}
                        isLoading={completedLoading}
                        error={completedError}
                        onPageChange={handleCompletedPageChange}
                    />
                );
            default:
                return (
                    <div className={nonprofitStyles.overviewTab}>
                        <h2 className={nonprofitStyles.welcomeHeading}>Welcome to WellFed</h2>
                        <p className={nonprofitStyles.welcomeText}>
                            {businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED ? (
                                "Your account is currently pending verification. We'll review your non-profit status and notify you once verified."
                            ) : (
                                'Your non-profit account has been verified. You can now receive and verify donations.'
                            )}
                        </p>
                    </div>
                );
        }
    };

    return (
        <div className={`${nonprofitStyles.layout} ${isDarkMode ? nonprofitStyles.darkTheme : nonprofitStyles.lightTheme}`}>
            <NonProfitProfileSidebar activeTab={activeTab} onTabChange={setActiveTab} />
            <div className={nonprofitStyles.mainContent}>
                <div className={nonprofitStyles.profileHeader}>
                    <div className={nonprofitStyles.profileImage}>
                        <div className={nonprofitStyles.avatarPlaceholder}>
                            {currentUser?.displayName?.[0] || currentUser?.email?.[0] || '?'}
                        </div>
                    </div>

                    <div className={nonprofitStyles.profileInfo}>
                        <div className={nonprofitStyles.nameSection}>
                            <div className={nonprofitStyles.nameAndBadge}>
                                <h1 className={nonprofitStyles.userName}>
                                    {currentUser?.displayName || currentUser?.email?.split('@')[0]}
                                </h1>
                                <span className={nonprofitStyles.userBadge}>Non-Profit Organization</span>
                            </div>
                            <div className={nonprofitStyles.userMetadata}>
                                <span className={nonprofitStyles.userEmail}>{currentUser?.email}</span>
                                <span className={nonprofitStyles.memberSince}>
                                    Member since {currentUser?.metadata?.creationTime ?
                                        formatMemberSince(Date.parse(currentUser.metadata.creationTime)) :
                                        'Loading...'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {renderTabContent()}
            </div>
        </div>
    );
};

export default NonProfitProfile; 