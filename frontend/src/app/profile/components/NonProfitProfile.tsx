import React, { useState } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { useTheme } from '@/src/context/ThemeContext';
import nonprofitStyles from '@/src/styles/NonProfitProfile.module.css';
import NonProfitProfileSidebar from './NonProfitProfileSidebar';
import ReceiptsTab from './ReceiptsTab';
import { CompletedReceipts } from '@/src/app/nonprofit-profile/components/CompletedReceipts';
import { PendingReceipts } from '@/src/app/nonprofit-profile/components/PendingReceipts';
import { BusinessStatus } from '@/src/types/BusinessStatus';

const NonProfitProfile: React.FC = () => {
    const { currentUser, businessStatus } = useAuth();
    const { isDarkMode } = useTheme();
    const [activeTab, setActiveTab] = useState('overview');

    const formatMemberSince = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'pending':
                return <PendingReceipts />;
            case 'completed':
                return <CompletedReceipts />;
            default: // overview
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