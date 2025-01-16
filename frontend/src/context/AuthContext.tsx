import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
    Auth,
    User,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    sendEmailVerification
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { BusinessStatus } from '../types/BusinessStatus';
import { getUserBusinessDetails } from '../app/users/services/userApi';

interface AuthContextType {
    currentUser: User | null;
    signup: (email: string, password: string, displayName?: string) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    loading: boolean;
    isEmailVerified: boolean;
    businessStatus: BusinessStatus | null;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [businessStatus, setBusinessStatus] = useState<BusinessStatus | null>(null);

    const signup = async (email: string, password: string, displayName?: string) => {
        try {
            const { user } = await createUserWithEmailAndPassword(auth, email, password);

            if (displayName) {
                await updateProfile(user, {
                    displayName: displayName
                });
            }

            await sendEmailVerification(user);
            setCurrentUser(user);
        } catch (error: any) {
            throw error;
        }
    };

    const login = async (email: string, password: string) => {
        const { user } = await signInWithEmailAndPassword(auth, email, password);

        if (!user.emailVerified) {
            throw new Error('Please verify your email before logging in');
        }

        try {
            const userDetails = await getUserBusinessDetails();
            console.log('Login - User Details Response:', userDetails);
            setBusinessStatus(userDetails);
            localStorage.setItem('businessStatus', JSON.stringify(userDetails));
            console.log('Login - Stored in localStorage:', localStorage.getItem('businessStatus'));
        } catch (error) {
            console.error('Failed to fetch user details:', error);
        }

        setCurrentUser(user);
        setIsEmailVerified(user.emailVerified);
    };

    const logout = async () => {
        await signOut(auth);
        setBusinessStatus(null);
        router.push('/login');
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user && user.emailVerified) {
                setCurrentUser(user);
                setIsEmailVerified(true);
                const storedStatus = localStorage.getItem('businessStatus');
                console.log('Auth Change - Retrieved from localStorage:', storedStatus);
                if (storedStatus) {
                    const parsedStatus = JSON.parse(storedStatus);
                    console.log('Auth Change - About to set status:', parsedStatus);
                    setBusinessStatus(parsedStatus);
                } else {
                    // If no stored status, fetch it
                    try {
                        const userDetails = await getUserBusinessDetails();
                        console.log('Auth Change - Fetching new status:', userDetails);
                        setBusinessStatus(userDetails);
                        localStorage.setItem('businessStatus', JSON.stringify(userDetails));
                    } catch (error) {
                        console.error('Failed to fetch business status:', error);
                    }
                }
            } else {
                setCurrentUser(null);
                setIsEmailVerified(false);
                setBusinessStatus(null);
                localStorage.removeItem('businessStatus');
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        signup,
        login,
        logout,
        loading,
        isEmailVerified,
        businessStatus
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}; 