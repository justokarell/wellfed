import React, {useEffect} from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import styles from '../styles/UserProfile.module.css';
import {useTheme} from '../context/ThemeContext';
import {useAuth} from '../context/AuthContext';
import {useRouter} from 'next/router';
import UserProfile from '@/src/app/profile/components/UserProfile';
import SubscriptionGuard from '@/src/app/stripe/components/SubscriptionGuard';

const Profile: React.FC = () => {
    const { isDarkMode } = useTheme();
    const { currentUser, loading: authLoading, businessStatus } = useAuth();
    const router = useRouter();

    // Handle authentication redirect
    useEffect(() => {
        if (!authLoading && !currentUser) {
            router.replace('/login');
        }
    }, [currentUser, authLoading, router]);

    // Show loading state or nothing while we determine if they can access the page
    // This will prevent any content flash before redirect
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

    const profileContent = (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <div className={styles.pageWrapper}>
                <div className={styles.content}>
                    <UserProfile businessStatus={businessStatus}/>
                </div>
                <Footer />
            </div>
        </div>
    );

    return (
        <SubscriptionGuard>
            {profileContent}
        </SubscriptionGuard>
    );
};

export default Profile; 