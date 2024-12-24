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

interface AuthContextType {
    currentUser: User | null;
    signup: (email: string, password: string, displayName?: string) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    loading: boolean;
    isEmailVerified: boolean;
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
            await signOut(auth); // Sign out immediately if email isn't verified
            throw new Error('Please verify your email before logging in');
        }

        setCurrentUser(user);
        setIsEmailVerified(user.emailVerified);
    };

    const logout = async () => {
        await signOut(auth);
        router.push('/');
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user && user.emailVerified) {
                setCurrentUser(user);
                setIsEmailVerified(true);
            } else {
                setCurrentUser(null);
                setIsEmailVerified(false);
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
        isEmailVerified
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}; 