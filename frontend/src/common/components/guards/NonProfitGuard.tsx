import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/src/context/AuthContext';
import { BusinessStatus } from '@/src/app/profile/types/BusinessStatusType';
import { getUserBusinessDetails } from '@/src/app/users/services/userApi';

interface NonProfitGuardProps {
    children: React.ReactNode;
}

export const NonProfitGuard: React.FC<NonProfitGuardProps> = ({ children }) => {
    const { currentUser } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAccess = async () => {
            if (!currentUser) {
                router.push('/login');
                return;
            }

            try {
                const status = await getUserBusinessDetails();
                if (status !== BusinessStatus.NON_PROFIT_VERIFIED) {
                    router.push('/profile');
                }
            } catch (error) {
                console.error('Error checking business status:', error);
                router.push('/profile');
            } finally {
                setIsLoading(false);
            }
        };

        checkAccess();
    }, [currentUser, router]);

    if (isLoading) {
        return <div>Loading...</div>; // Or your loading component
    }

    return <>{children}</>;
}; 