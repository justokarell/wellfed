import {useState} from 'react';
import {createUserWithEmailAndPassword, sendEmailVerification, updateProfile} from 'firebase/auth';
import {auth} from '@/src/config/firebase';
import {validatePassword} from '@/src/common/utils/passwordValidation';
import {createBackendUser} from '@/src/app/users/services/userApi';
import {createCheckoutSession} from '@/src/app/stripe/services/paymentApi';
import Toast from '../../../common/components/layout/Toast';
import {useRouter} from 'next/router';
import {SignupFormData} from './SignupSteps';


const WELLFED_SUBSCRIPTION_PRICE_ID = process.env.NEXT_PUBLIC_WELLFED_SUBSCRIPTION_PRICE_ID;

interface SignupHandlerProps {
    children: (
        error: string,
        loading: boolean,
        verificationSent: boolean,
        handleSubmit: (formData: SignupFormData) => Promise<void>,
        handleCheckout: () => Promise<void>,
        checkoutLoading: boolean,
        resetError: () => void
    ) => React.ReactNode;
}

const SignupHandler = ({children}: SignupHandlerProps) => {
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [verificationSent, setVerificationSent] = useState(false);
    const router = useRouter();
    const [toast, setToast] = useState<{
        message: string;
        type: 'info' | 'success' | 'error';
        isVisible: boolean;
    }>({
        message: '',
        type: 'info',
        isVisible: false
    });

    // Function to reset error state
    const resetError = () => {
        setError('');
    };

    const showToast = (message: string, type: 'info' | 'success' | 'error') => {
        setToast({ message, type, isVisible: true });
        // Hide toast after 3 seconds
        setTimeout(() => {
            setToast(prev => ({ ...prev, isVisible: false }));
        }, 3000);
    };

    const validateForm = (formData: SignupFormData) => {
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return false;
        }

        const passwordValidation = validatePassword(formData.password);
        if (!passwordValidation.isValid) {
            setError(passwordValidation.errors.join('\n'));
            return false;
        }

        return true;
    };

    const createFirebaseUser = async (formData: SignupFormData) => {
        try {
            // Create the Firebase user using custom signup function to avoid the automatic
            // redirection that might happen with the AuthContext's signup
            const {user} = await createUserWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );

            // Update profile with display name if provided
            if (formData.displayName) {
                await updateProfile(user, {
                    displayName: formData.displayName
                });
            }

            return user;
        } catch (error: any) {
            // Handle Firebase auth errors directly
            if (error && error.code) {
                switch (error.code) {
                    case 'auth/email-already-in-use':
                        throw new Error('This email address is already in use');
                    case 'auth/weak-password':
                        throw new Error('Password is too weak. Please use a stronger password');
                    case 'auth/invalid-email':
                        throw new Error('Invalid email address format');
                    default:
                        throw new Error(`Authentication error: ${error.message || 'Unknown error'}`);
                }
            }

            // If it's not a Firebase error, just pass it through
            throw error;
        }
    };

    const clearToast = () => {
        setToast(prev => ({ ...prev, isVisible: false }));
    };

    const handleCheckout = async () => {
        setCheckoutLoading(true);
        try {
            showToast('Preparing checkout...', 'info');

            if (!WELLFED_SUBSCRIPTION_PRICE_ID) {
                throw new Error('Subscription price ID is not configured');
            }

            // Create a checkout session
            const {url, alreadySubscribed, message} = await createCheckoutSession(WELLFED_SUBSCRIPTION_PRICE_ID);

            if (alreadySubscribed) {
                // User already has an active subscription
                showToast(message || 'You already have an active subscription!', 'success');
                setTimeout(() => {
                    router.push('/');
                }, 2000);
            } else if (url) {
                // Open Stripe checkout in a new tab (this will be triggered by user click)
                window.open(url, '_blank');
            } else {
                throw new Error('No checkout URL returned');
            }
        } catch (error: any) {
            showToast('Error preparing checkout. Please try again later.', 'error');
        } finally {
            setCheckoutLoading(false);
        }
    };

    const handleBackendUserCreation = async (user: any, formData: SignupFormData) => {
        showToast('Validating address...', 'info');
        try {
            await createBackendUser({
                firebaseUid: user.uid,
                email: user.email,
                displayName: user.displayName,
                emailVerified: user.emailVerified,
                street: formData.street,
                city: formData.city,
                state: formData.state,
                zip: formData.zip,
                ein: formData.ein || undefined,
                phone: formData.phone || undefined,
                nonProfitCcEmails: formData.notificationEmails?.length > 0 ? formData.notificationEmails : undefined
            });

            await sendEmailVerification(user);
            setVerificationSent(true);
            showToast('Successfully onboarded!', 'success');
        } catch (error: any) {
            clearToast();

            // Extract the most specific error message available
            let errorMessage = 'Failed to create backend user. Please try again.';

            // Check for response data message
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }
            // Specific error handling for address validation issues
            else if (error.response?.status === 422) {
                errorMessage = 'Address validation failed. Please check your address and try again.';
            }
            // Check for specific error patterns
            else if (error.response?.data?.error) {
                errorMessage = error.response.data.error;
            }
            // Check for InvalidAddressException
            else if (error.message && error.message.includes('InvalidAddressException')) {
                errorMessage = 'Unable to validate address. Please check all address fields and try again.';
            }
            // For conflict errors
            else if (error.response?.status === 409) {
                errorMessage = error.response.data.message || 'An account already exists with this ID. Please try logging in.';
            }

            setError(errorMessage);
            throw error;
        }
    };

    const handleSubmit = async (formData: SignupFormData) => {
        setError('');
        setLoading(true);
        // Reset verification status at the start of submission
        setVerificationSent(false);

        if (!validateForm(formData)) {
            setLoading(false);
            return;
        }

        try {
            showToast('Creating account...', 'info');

            // Step 1: Create Firebase user
            let user;
            try {
                user = await createFirebaseUser(formData);
            } catch (firebaseError: any) {
                clearToast();
                // This error comes from our error handling and is already properly formatted
                setError(firebaseError.message);
                setLoading(false);
                return;
            }

            try {
                // Step 2: Create backend user and send verification email
                await handleBackendUserCreation(user, formData);
                // Note: setVerificationSent(true) is called inside handleBackendUserCreation
            } catch (backendError: any) {
                clearToast();

                // If backend creation fails, delete the Firebase user
                try {
                    await user.delete();
                } catch (deleteError) {
                    console.error("Error deleting Firebase user after backend creation failure:", deleteError);
                }

                // Error message is already set in handleBackendUserCreation
                setLoading(false);
                return;
            }
        } catch (err: any) {
            clearToast();
            // Catch any other unexpected errors
            console.error("Unexpected error during signup:", err);
            setError('An unexpected error occurred. Please try again.');
            setLoading(false);
            return;
        }

        setLoading(false);
        // Double check verification is set to true after successful signup
        // This ensures the UI shows the verification message
        setVerificationSent(true);
    };

    return (
        <>
            <Toast {...toast} />
            {children(error, loading, verificationSent, handleSubmit, handleCheckout, checkoutLoading, resetError)}
        </>
    );
};

export default SignupHandler; 