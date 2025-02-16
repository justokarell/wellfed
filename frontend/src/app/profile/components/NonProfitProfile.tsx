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
import { fetchNonprofitCcList, updateNonprofitCcList } from '@/src/app/nonprofit-profile/services/nonprofitCcEmailsApi';
import Toast from '@/src/common/components/layout/Toast';

const MAX_CC_EMAILS = 6;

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

    // Add new state for CC emails
    const [ccEmailError, setCcEmailError] = useState<string | null>(null);

    // New state for CC list loading and error
    const [isCcListLoading, setIsCcListLoading] = useState(false);
    const [ccListError, setCcListError] = useState<string | null>(null);

    // New state for CC inputs
    const [ccInputs, setCcInputs] = useState<string[]>(Array(MAX_CC_EMAILS).fill(''));
    const [isSaving, setIsSaving] = useState(false);

    // New state for toast
    const [toastMessage, setToastMessage] = useState('');
    const [toastType, setToastType] = useState<'info' | 'success' | 'error'>('info');
    const [isToastVisible, setIsToastVisible] = useState(false);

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

    // Load CC list when component mounts
    useEffect(() => {
        const loadCcList = async () => {
            if (businessStatus === BusinessStatus.NON_PROFIT_VERIFIED) {
                setIsCcListLoading(true);
                try {
                    const data = await fetchNonprofitCcList();
                    // Sort emails alphabetically and pad with empty strings
                    const sortedEmails = [...data].sort((a, b) => a.localeCompare(b));
                    setCcInputs([...sortedEmails, ...Array(MAX_CC_EMAILS - data.length).fill('')]);
                } catch (err) {
                    setCcListError('Failed to load CC list');
                } finally {
                    setIsCcListLoading(false);
                }
            }
        };

        loadCcList();
    }, [businessStatus]);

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

    const handleCcInputChange = (index: number, value: string) => {
        const newInputs = [...ccInputs];
        newInputs[index] = value;
        setCcInputs(newInputs);
    };

    const showToast = (message: string, type: 'info' | 'success' | 'error') => {
        setToastMessage(message);
        setToastType(type);
        setIsToastVisible(true);
        setTimeout(() => setIsToastVisible(false), 3000);
    };

    const handleSubmitCcEmails = async () => {
        setIsSaving(true);
        setCcEmailError(null);
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const validEmails = ccInputs.filter(email => email.trim() !== '');
        
        if (validEmails.some(email => !emailRegex.test(email))) {
            setCcEmailError('Please ensure all emails are valid');
            setIsSaving(false);
            return;
        }

        try {
            const uniqueEmails = Array.from(new Set(validEmails)).sort((a, b) => a.localeCompare(b));
            await updateNonprofitCcList(uniqueEmails);
            setCcInputs([...uniqueEmails, ...Array(MAX_CC_EMAILS - uniqueEmails.length).fill('')]);
            setCcEmailError(null);
            showToast('CC list updated successfully!', 'success');
        } catch (err) {
            if (err instanceof Error) {
                showToast(err.message, 'error');
            } else {
                showToast('Failed to update CC list', 'error');
            }
        } finally {
            setIsSaving(false);
        }
    };

    const renderCcSection = () => (
        <div className={nonprofitStyles.ccSection}>
            <h3 className={nonprofitStyles.ccTitle}>CC Recipients</h3>
            <p className={nonprofitStyles.ccDescription}>
                Add or modify up to 6 email addresses to be CC'd on all donation verification requests.
            </p>

            {isCcListLoading ? (
                <div className={nonprofitStyles.loadingOverlay}>Loading CC list...</div>
            ) : ccListError ? (
                <p className={nonprofitStyles.ccError}>{ccListError}</p>
            ) : (
                <>
                    <div className={nonprofitStyles.ccGrid}>
                        {ccInputs.map((email, index) => (
                            <input
                                key={index}
                                type="email"
                                value={email}
                                onChange={(e) => handleCcInputChange(index, e.target.value)}
                                placeholder={`Email ${index + 1}`}
                                className={nonprofitStyles.ccInput}
                            />
                        ))}
                    </div>
                    <button
                        onClick={handleSubmitCcEmails}
                        disabled={isSaving}
                        className={nonprofitStyles.ccSubmitButton}
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </>
            )}
        </div>
    );

    const renderOverviewTab = () => (
        <div className={nonprofitStyles.overviewTab}>
            <div className={nonprofitStyles.welcomeBox}>
                <h2 className={nonprofitStyles.welcomeHeading}>Welcome to WellFed</h2>
                <p className={nonprofitStyles.welcomeText}>
                    {businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED ? (
                        "Your account is currently pending verification. We'll review your non-profit status and notify you once verified."
                    ) : (
                        'Your non-profit account has been verified. You can now receive and verify donations.'
                    )}
                </p>
            </div>

            {businessStatus === BusinessStatus.NON_PROFIT_VERIFIED && (
                <div className={nonprofitStyles.ccBox}>
                    {renderCcSection()}
                </div>
            )}
        </div>
    );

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
                return renderOverviewTab();
        }
    };

    return (
        <div className={`${nonprofitStyles.layout} ${isDarkMode ? nonprofitStyles.darkTheme : nonprofitStyles.lightTheme}`}>
            <Toast 
                message={toastMessage}
                type={toastType}
                isVisible={isToastVisible}
            />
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