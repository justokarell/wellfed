import {createContext, useContext, useEffect, useState, useRef} from 'react';
import { useRouter } from 'next/router';
import {
    Auth,
    User,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    sendEmailVerification,
    getAuth,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { BusinessStatus } from '../types/BusinessStatus';
import { getUserBusinessDetails } from '../app/users/services/userApi';

// Constants for authentication caching
const AUTH_CACHE_KEY = 'firebase_auth_cache';
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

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

/**
 * Handles Firebase authentication errors and converts them to user-friendly messages
 * @param error The error from Firebase
 * @returns A new Error with a user-friendly message
 */
const handleFirebaseAuthError = (error: any): Error => {
    // Check if it's a Firebase error
    if (error && error.code) {
        // Authentication errors
        switch (error.code) {
            case 'auth/invalid-credential':
            case 'auth/user-not-found':
            case 'auth/wrong-password':
                return new Error('Invalid username or password');

            case 'auth/too-many-requests':
                return new Error('Too many failed login attempts. Please try again later or reset your password');

            case 'auth/network-request-failed':
                return new Error('Network error. Please check your connection and try again');

            case 'auth/email-already-in-use':
                return new Error('This email address is already in use');

            case 'auth/weak-password':
                return new Error('Password is too weak. Please use a stronger password');

            case 'auth/invalid-email':
                return new Error('Invalid email address format');

            default:
                console.error('Unhandled Firebase error:', error);
                return new Error(`Authentication error: ${error.message || 'Unknown error'}`);
        }
    }

    // If error already has a message, use it
    if (error && error.message) {
        return new Error(error.message);
    }

    // Generic error fallback
    console.error('Unknown error during authentication:', error);
    return new Error('An unexpected error occurred. Please try again later.');
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [businessStatus, setBusinessStatus] = useState<BusinessStatus | null>(null);
    // Add a flag to prevent automatic logout during state transitions
    const isAuthChanging = useRef(false);

    const saveAuthToCache = (user: User, verifiedStatus: boolean, business: BusinessStatus | null) => {
        try {
            // Create cache object with expiry
            const cacheData = {
                timestamp: Date.now(),
                expiresAt: Date.now() + CACHE_EXPIRY_MS,
                user: {
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName,
                    emailVerified: user.emailVerified,
                    // Include metadata for better caching
                    metadata: user.metadata,
                },
                isEmailVerified: verifiedStatus,
                businessStatus: business
            };

            // Save to localStorage
            localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify(cacheData));
        } catch (error) {
            console.error('Error saving auth data to cache:', error);
        }
    };

    const loadAuthFromCache = () => {
        try {
            const cachedData = localStorage.getItem(AUTH_CACHE_KEY);
            if (!cachedData) return null;

            const parsedData = JSON.parse(cachedData);

            // Check if cache is expired
            if (parsedData.expiresAt && parsedData.expiresAt < Date.now()) {
                // Cache expired, remove it
                localStorage.removeItem(AUTH_CACHE_KEY);
                return null;
            }

            return parsedData;
        } catch (error) {
            console.error('Error loading auth data from cache:', error);
            // If there's any error with the cache, remove it
            localStorage.removeItem(AUTH_CACHE_KEY);
            return null;
        }
    };

    const clearAuthCache = () => {
        localStorage.removeItem(AUTH_CACHE_KEY);
    };

    const signup = async (email: string, password: string, displayName?: string) => {
        try {
            // Persistence is already set in firebase.ts
            const { user } = await createUserWithEmailAndPassword(auth, email, password);

            if (displayName) {
                await updateProfile(user, {
                    displayName: displayName
                });
            }

            await sendEmailVerification(user);
            setCurrentUser(user);
        } catch (error: any) {
            throw handleFirebaseAuthError(error);
        }
    };

    const login = async (email: string, password: string) => {
        try {
            // Mark that we're handling auth changes
            isAuthChanging.current = true;

            // Persistence is already set in firebase.ts
            const {user} = await signInWithEmailAndPassword(auth, email, password);

            if (!user.emailVerified) {
                isAuthChanging.current = false;
                throw new Error('Please verify your email before logging in');
            }

            setCurrentUser(user);
            setIsEmailVerified(user.emailVerified);

            // Fetch business status
            const userBusinessDetails = await getUserBusinessDetails();
            setBusinessStatus(userBusinessDetails);

            // Cache the authentication data for future use
            saveAuthToCache(user, user.emailVerified, userBusinessDetails);

            // Auth change is complete
            isAuthChanging.current = false;
        } catch (error: any) {
            // Reset flag even if there's an error
            isAuthChanging.current = false;

            // Use our error handler function
            throw handleFirebaseAuthError(error);
        }
    };

    const logout = async () => {
        try {
            // Mark that we're handling auth changes
            isAuthChanging.current = true;
            
            await signOut(auth);
            // Clear all localStorage and sessionStorage data
            localStorage.clear();
            sessionStorage.clear();
            // Also explicitly clear our auth cache
            clearAuthCache();

            // Reset states
            setCurrentUser(null);
            setIsEmailVerified(false);
            setBusinessStatus(null);

            // Auth change is complete
            isAuthChanging.current = false;
            
            // Redirect to login page after successful logout
            router.replace('/login');
        } catch (error) {
            // Reset flag even if there's an error
            isAuthChanging.current = false;
            console.error('Error logging out:', error);
        }
    };

    useEffect(() => {
        let isMounted = true;

        // Check cache at component initialization
        const cachedAuth = loadAuthFromCache();

        if (cachedAuth && !currentUser && isMounted) {
            console.log('Loading authentication from cache');
            // Use cached data to avoid unnecessary Firebase calls
            // Note: Firebase will still validate the token in the background
            setCurrentUser(cachedAuth.user as unknown as User);
            setIsEmailVerified(cachedAuth.isEmailVerified);
            setBusinessStatus(cachedAuth.businessStatus);
        }
        
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            // Avoid handling auth changes if we're in the middle of login/logout
            if (isAuthChanging.current) {
                console.log('Ignoring auth state change during login/logout process');
                return;
            }

            // If we get a null user but have a valid cached user, don't log out immediately
            // This helps prevent unwanted logouts when Firebase re-validates tokens
            if (!user && cachedAuth && cachedAuth.expiresAt > Date.now() && isMounted) {
                console.log('Firebase reported logged out, but using cached auth data');
                // Continue using cached data
                return;
            }

            if (user && user.emailVerified && isMounted) {
                setCurrentUser(user);
                setIsEmailVerified(true);

                // Check if we already have business status in cache
                const cachedData = loadAuthFromCache();
                let userBusinessDetails = null;

                if (cachedData && cachedData.businessStatus) {
                    // Use cached business status if available
                    userBusinessDetails = cachedData.businessStatus;
                    setBusinessStatus(userBusinessDetails);
                } else {
                    try {
                        // Fetch business status only if not in cache
                        userBusinessDetails = await getUserBusinessDetails();
                        if (isMounted) {
                            setBusinessStatus(userBusinessDetails);
                        }
                    } catch (error) {
                        console.error('Error fetching business status:', error);
                    }
                }

                // Update the cache with the latest data
                saveAuthToCache(user, user.emailVerified, userBusinessDetails);
            } else if (!user && isMounted) {
                setCurrentUser(null);
                setIsEmailVerified(false);
                setBusinessStatus(null);
                // Clear the cache if user is not authenticated
                clearAuthCache();
            }

            if (isMounted) {
                setLoading(false);
            }
        });

        return () => {
            isMounted = false;
            unsubscribe();
        };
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