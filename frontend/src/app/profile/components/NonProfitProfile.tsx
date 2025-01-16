import React, { useState } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import styles from '@/src/styles/Profile.module.css';
import NonProfitProfileSidebar from './NonProfitProfileSidebar';
import ReceiptsTab from './ReceiptsTab';
import { BusinessStatus } from '@/src/types/BusinessStatus';

const NonProfitProfile: React.FC = () => {
    const { currentUser, businessStatus } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');

    const formatMemberSince = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'receipts':
                return <ReceiptsTab />;
            default: // overview
                return (
                    <div className={styles.overviewTab}>
                        <h2 className={styles.welcomeHeading}>Welcome to WellFed</h2>
                        <p className={styles.welcomeText}>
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
        <div className={styles.layout}>
            <NonProfitProfileSidebar activeTab={activeTab} onTabChange={setActiveTab} />
            <div className={styles.mainContent}>
                <div className={styles.profileHeader}>
                    <div className={styles.profileImage}>
                        <div className={styles.avatarPlaceholder}>
                            {currentUser?.displayName?.[0] || currentUser?.email?.[0] || '?'}
                        </div>
                    </div>

                    <div className={styles.profileInfo}>
                        <div className={styles.nameSection}>
                            <div className={styles.nameRow}>
                                <div className={styles.nameAndBadge}>
                                    <h1 className={styles.userName}>
                                        {currentUser?.displayName || currentUser?.email?.split('@')[0]}
                                    </h1>
                                    <span className={styles.userBadge}>Non-Profit Organization</span>
                                </div>
                                <div className={styles.userMetadata}>
                                    <span className={styles.userEmail}>{currentUser?.email}</span>
                                    <span className={styles.memberSince}>
                                        Member since {currentUser?.metadata?.creationTime ?
                                            formatMemberSince(Date.parse(currentUser.metadata.creationTime)) :
                                            'Loading...'}
                                    </span>
                                </div>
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