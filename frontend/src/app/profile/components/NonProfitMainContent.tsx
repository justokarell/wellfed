import React from 'react';
import styles from '@/src/styles/NonProfitProfile.module.css';
import { useAuth } from '@/src/context/AuthContext';
import { PendingReceipts } from '@/src/app/nonprofit-profile/components/PendingReceipts';
import { CompletedReceipts } from '@/src/app/nonprofit-profile/components/CompletedReceipts';
import { PaginatedPendingReceipts} from '@/src/app/nonprofit-profile/services/fetchPendingReceiptsApi';

interface NonProfitMainContentProps {
    activeTab: string;
    pendingReceipts: PaginatedPendingReceipts | null;
    completedReceipts: PaginatedPendingReceipts | null;
    pendingPage: number;
    completedPage: number;
    pendingLoading: boolean;
    completedLoading: boolean;
    pendingError: string | null;
    completedError: string | null;
    onPendingPageChange: (page: number) => void;
    onCompletedPageChange: (page: number) => void;
    renderOverviewTab: () => React.ReactNode;
}

const NonProfitMainContent: React.FC<NonProfitMainContentProps> = ({
    activeTab,
    pendingReceipts,
    completedReceipts,
    pendingPage,
    completedPage,
    pendingLoading,
    completedLoading,
    pendingError,
    completedError,
    onPendingPageChange,
    onCompletedPageChange,
    renderOverviewTab
}) => {
    const { currentUser } = useAuth();

    return (
        <div className={styles.mainContentWrapper}>
            <div className={styles.profileHeader}>
                <div className={styles.profileImage}>
                    <div className={styles.avatarPlaceholder}>
                        {currentUser?.displayName?.[0] || currentUser?.email?.[0] || '?'}
                    </div>
                </div>

                <div className={styles.profileInfo}>
                    <div className={styles.nameSection}>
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

            <div className={styles.mainContentScroll}>
                {activeTab === 'pending' ? (
                    <PendingReceipts
                        paginatedData={pendingReceipts}
                        currentPage={pendingPage}
                        isLoading={pendingLoading}
                        error={pendingError}
                        onPageChange={onPendingPageChange}
                    />
                ) : activeTab === 'completed' ? (
                    <CompletedReceipts
                        paginatedData={completedReceipts}
                        currentPage={completedPage}
                        isLoading={completedLoading}
                        error={completedError}
                        onPageChange={onCompletedPageChange}
                    />
                ) : (
                    renderOverviewTab()
                )}
            </div>
        </div>
    );
};

const formatMemberSince = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });
};

export default NonProfitMainContent; 