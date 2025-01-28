import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/src/context/AuthContext';
import { BusinessStatus } from '@/src/types/BusinessStatus';
import NavBar from '../layout/NavBar';
import Footer from '../layout/Footer';
import styles from '@/src/styles/PostDonation.module.css';
import { useTheme } from '@/src/context/ThemeContext';

interface PostDonationGuardProps {
    children: React.ReactNode;
}

const PostDonationGuard: React.FC<PostDonationGuardProps> = ({ children }) => {
    const router = useRouter();
    const { businessStatus, loading } = useAuth();
    const { isDarkMode } = useTheme();

    useEffect(() => {
        if (!loading && (
            businessStatus === BusinessStatus.NON_PROFIT_VERIFIED || 
            businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED
        )) {
            router.replace('/profile');
        }
    }, [businessStatus, loading, router]);

    // Show loading state while checking status OR if we know they're a non-profit (while redirecting)
    if (loading || 
        businessStatus === BusinessStatus.NON_PROFIT_VERIFIED || 
        businessStatus === BusinessStatus.NON_PROFIT_UNVERIFIED
    ) {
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

    return <>{children}</>;
};

export default PostDonationGuard; 