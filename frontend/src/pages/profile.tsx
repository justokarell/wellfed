import React from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import styles from '../styles/Profile.module.css';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { BusinessStatus } from '@/src/types/BusinessStatus';
import { useRouter } from 'next/router';
import RegularProfile from '@/src/app/profile/components/RegularProfile';
import NonProfitProfile from '@/src/app/profile/components/NonProfitProfile';
import SubscriptionGuard from '@/src/app/stripe/components/SubscriptionGuard';

const Profile: React.FC = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading, businessStatus } = useAuth();
    const router = useRouter();

    // Show loading state until we have both auth and business status
    if (authLoading || !currentUser || businessStatus === null) {
        return (
            <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
                <NavBar />
                <div className={styles.content}>
                    <div className={styles.loading}></div>
                </div>
                <Footer />
            </div>  
        );
    }

    // Redirect to login if not authenticated
    if (!currentUser) {
        router.push('/login');
        return null;
    }

    // The profile content that will be wrapped with SubscriptionGuard
    const profileContent = (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <div className={styles.pageWrapper}>
                <div className={styles.content}>
                    {businessStatus === BusinessStatus.NON_PROFIT_VERIFIED ||
                        businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED ? (
                        <NonProfitProfile />
                    ) : (
                        <RegularProfile />
                    )}
                </div>
                <Footer />
            </div>
        </div>
    );

    // Apply the SubscriptionGuard to all users, including non-profits
    return (
        <SubscriptionGuard>
            {profileContent}
        </SubscriptionGuard>
    );
};

export default Profile; 