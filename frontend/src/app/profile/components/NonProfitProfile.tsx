import React, {useState, useEffect, useCallback} from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { useTheme } from '@/src/context/ThemeContext';
import nonprofitStyles from '@/src/styles/NonProfitProfile.module.css';
import NonProfitProfileSidebar from './NonProfitProfileSidebar';
import { PendingReceipts } from '@/src/app/nonprofit-profile/components/PendingReceipts';
import { CompletedReceipts } from '@/src/app/nonprofit-profile/components/CompletedReceipts';
import { fetchPendingReceipts, PaginatedPendingReceipts } from '@/src/app/nonprofit-profile/services/fetchPendingReceiptsApi';
import { fetchCompletedReceipts } from '@/src/app/nonprofit-profile/services/fetchCompletedReceiptsApi';
import { BusinessStatus } from '@/src/types/BusinessStatus';
import { fetchNonprofitOverviewDetails, updateNonprofitOverviewDetails } from '@/src/app/nonprofit-profile/services/nonprofitOverviewDetailsApi';
import Toast from '@/src/common/components/layout/Toast';

const MAX_CC_EMAILS = 6;

/**
 * NonProfitProfile component for nonprofit users
 * Displays nonprofit profile information, settings, and donation receipt management
 * Works with the improved AuthContext with caching
 */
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

    // CC Emails State
    const [ccEmailError, setCcEmailError] = useState<string | null>(null);
    const [isCcListLoading, setIsCcListLoading] = useState(false);
    const [ccListError, setCcListError] = useState<string | null>(null);
    const [ccInputs, setCcInputs] = useState<string[]>(Array(MAX_CC_EMAILS).fill(''));
    const [isSaving, setIsSaving] = useState(false);

    // Toast State
    const [toastMessage, setToastMessage] = useState('');
    const [toastType, setToastType] = useState<'info' | 'success' | 'error'>('info');
    const [isToastVisible, setIsToastVisible] = useState(false);

    // Donation Instructions State
    const [donationInstructions, setDonationInstructions] = useState('');
    const [isDonationInstructionsSaving, setIsDonationInstructionsSaving] = useState(false);

    // Accepting Donations State
    const [isCurrentlyAcceptingDonations, setIsCurrentlyAcceptingDonations] = useState(false);

    // Track initial values for detecting changes
    const [initialValues, setInitialValues] = useState({
        ccList: [] as string[],
        donationInstructions: '',
        currentlyAcceptingDonations: false
    });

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

    // Load CC list and donation instructions when component mounts
    useEffect(() => {
        const loadProfileDetails = async () => {
            if (businessStatus === BusinessStatus.NON_PROFIT_VERIFIED) {
                setIsCcListLoading(true);
                try {
                    const data = await fetchNonprofitOverviewDetails();
                    // Sort emails alphabetically and pad with empty strings
                    const sortedEmails = [...data.ccList].sort((a, b) => a.localeCompare(b));
                    const paddedEmails = [...sortedEmails, ...Array(MAX_CC_EMAILS - sortedEmails.length).fill('')];
                    
                    setCcInputs(paddedEmails);
                    setDonationInstructions(data.donationInstructions || '');
                    setIsCurrentlyAcceptingDonations(data.currentlyAcceptingDonations);
                    
                    // Store initial values
                    setInitialValues({
                        ccList: sortedEmails,
                        donationInstructions: data.donationInstructions || '',
                        currentlyAcceptingDonations: data.currentlyAcceptingDonations
                    });
                } catch (err) {
                    setCcListError('Failed to load profile details');
                } finally {
                    setIsCcListLoading(false);
                }
            }
        };

        loadProfileDetails();
    }, [businessStatus]);

    const handlePendingPageChange = useCallback((page: number) => {
        setPendingPage(page);
    }, []);

    const handleCompletedPageChange = useCallback((page: number) => {
        setCompletedPage(page);
    }, []);

    const formatMemberSince = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    };

    const handleCcInputChange = useCallback((index: number, value: string) => {
        setCcInputs(prev => {
            const newInputs = [...prev];
            newInputs[index] = value;
            return newInputs;
        });
    }, []);

    const showToast = useCallback((message: string, type: 'info' | 'success' | 'error') => {
        setToastMessage(message);
        setToastType(type);
        setIsToastVisible(true);
        setTimeout(() => setIsToastVisible(false), 3000);
    }, []);

    // Check if there are changes to save
    const hasChanges = useCallback(() => {
        // Get current valid emails
        const currentEmails = ccInputs
            .filter(email => email.trim() !== '')
            .sort((a, b) => a.localeCompare(b));

        // Compare arrays
        const emailsChanged = JSON.stringify(currentEmails) !== JSON.stringify(initialValues.ccList);
        
        // Compare other fields
        const instructionsChanged = donationInstructions !== initialValues.donationInstructions;
        const currentlyAcceptingDonationsChanged = isCurrentlyAcceptingDonations !== initialValues.currentlyAcceptingDonations;

        return emailsChanged || instructionsChanged || currentlyAcceptingDonationsChanged;
    }, [ccInputs, donationInstructions, isCurrentlyAcceptingDonations, initialValues]);

    const handleUpdateProfile = async () => {
        setIsSaving(true);
        setCcEmailError(null);
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const validEmails = ccInputs.filter(email => email.trim() !== '');
        
        // Check each non-empty email
        const invalidEmails = validEmails.filter(email => !emailRegex.test(email));
        
        if (invalidEmails.length > 0) {
            showToast('One or more email addresses are invalid', 'error');
            setIsSaving(false);
            return;
        }

        try {
            const uniqueEmails = Array.from(new Set(validEmails)).sort((a, b) => a.localeCompare(b));
            await updateNonprofitOverviewDetails(uniqueEmails, donationInstructions, isCurrentlyAcceptingDonations);
            
            // Update initial values after successful save
            setInitialValues({
                ccList: uniqueEmails,
                donationInstructions,
                currentlyAcceptingDonations: isCurrentlyAcceptingDonations
            });
            
            setCcInputs([...uniqueEmails, ...Array(MAX_CC_EMAILS - uniqueEmails.length).fill('')]);
            setCcEmailError(null);
            showToast('Profile updated successfully!', 'success');
        } catch (err) {
            if (err instanceof Error) {
                showToast(err.message, 'error');
            } else {
                showToast('Failed to update profile', 'error');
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
                <div className={nonprofitStyles.ccGrid}>
                    {ccInputs.map((email, index) => (
                        <input
                            key={index}
                            type="email"
                            value={email}
                            onChange={(e) => handleCcInputChange(index, e.target.value)}
                            placeholder={`Email ${index + 1}`}
                            className={`${nonprofitStyles.ccInput} ${
                                email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) 
                                    ? nonprofitStyles.ccInputError 
                                    : ''
                            }`}
                        />
                    ))}
                </div>
            )}
        </div>
    );

    const renderDonationInstructionsSection = () => (
        <div className={nonprofitStyles.donationInstructionsSection}>
            <h3 className={nonprofitStyles.donationInstructionsTitle}>
                Donation Instructions
            </h3>
            <p className={nonprofitStyles.donationInstructionsDescription}>
                Provide instructions for donors about how to make donations to your organization. 
                This information will be visible to donors when they select your organization.
            </p>
            <textarea
                className={nonprofitStyles.donationInstructionsInput}
                value={donationInstructions}
                onChange={(e) => setDonationInstructions(e.target.value)}
                placeholder="Enter instructions for donors about how to make donations to your organization..."
                rows={6}
            />
        </div>
    );

    // Toggle switch component for accepting donations
    const renderCurrentlyAcceptingDonationsToggle = () => (
        <div className={nonprofitStyles.currentlyAcceptingDonationsContainer}>
            <label className={nonprofitStyles.currentlyAcceptingDonationsToggle}>
                <input
                    type="checkbox"
                    checked={isCurrentlyAcceptingDonations}
                    onChange={(e) => setIsCurrentlyAcceptingDonations(e.target.checked)}
                    className={nonprofitStyles.currentlyAcceptingDonationsCheckbox}
                />
                <span className={nonprofitStyles.currentlyAcceptingDonationsSlider}></span>
            </label>
            <span className={nonprofitStyles.currentlyAcceptingDonationsLabel}>
                {isCurrentlyAcceptingDonations ? 'Accepting Donations' : 'Not Accepting Donations'}
            </span>
        </div>
    );

    const renderOverviewTab = () => (
        <div className={nonprofitStyles.overviewTab}>
            <div className={nonprofitStyles.overviewContent}>
                <div className={nonprofitStyles.welcomeBox}>
                    {businessStatus === BusinessStatus.NON_PROFIT_VERIFIED && (
                        <div className={nonprofitStyles.updateButtonContainer}>
                            <button
                                onClick={handleUpdateProfile}
                                disabled={isSaving || !hasChanges()}
                                className={nonprofitStyles.updateProfileButton}
                            >
                                {isSaving ? 'Saving...' : 'Update Profile'}
                            </button>
                        </div>
                    )}
                    <div className={nonprofitStyles.welcomeHeader}>
                        <div className={nonprofitStyles.welcomeHeaderContent}>
                            <div className={nonprofitStyles.welcomeHeaderTop}>
                                <h2 className={nonprofitStyles.welcomeHeading}>Welcome to WellFed</h2>
                                {businessStatus === BusinessStatus.NON_PROFIT_VERIFIED && (
                                    <div className={nonprofitStyles.headerControls}>
                                        {renderCurrentlyAcceptingDonationsToggle()}
                                    </div>
                                )}
                            </div>
                            <p className={nonprofitStyles.welcomeSubheading}>
                                {businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED ? (
                                    "Your account is currently pending verification."
                                ) : (
                                    'Manage your donation settings below.'
                                )}
                            </p>
                        </div>
                    </div>
                    
                    {businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED && (
                        <div className={nonprofitStyles.verificationMessage}>
                            <span className={nonprofitStyles.verificationIcon}>⏳</span>
                            <p>We'll review your non-profit status and notify you once verified.</p>
                        </div>
                    )}
                </div>

                {businessStatus === BusinessStatus.NON_PROFIT_VERIFIED && (
                    <div className={nonprofitStyles.settingsGrid}>
                        <div className={nonprofitStyles.settingsBox}>
                            {renderCcSection()}
                        </div>
                        <div className={nonprofitStyles.settingsBox}>
                            {renderDonationInstructionsSection()}
                        </div>
                    </div>
                )}
            </div>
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
            <div className={nonprofitStyles.navbarSeparator}></div>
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