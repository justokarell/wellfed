import { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile, sendEmailVerification } from 'firebase/auth';
import { auth } from '@/src/config/firebase';
import { validatePassword } from '@/src/common/utils/passwordValidation';
import { createBackendUser } from '@/src/app/users/services/userApi';
import Toast from '../../../common/components/layout/Toast';

interface SignupHandlerProps {
    formData: {
        displayName: string;
        email: string;
        password: string;
        confirmPassword: string;
        street: string;
        city: string;
        state: string;
        zip: string;
        ein?: string;
    };
    children: (
        error: string,
        loading: boolean,
        verificationSent: boolean,
        handleSubmit: (e: React.FormEvent) => Promise<void>
    ) => React.ReactNode;
}

const SignupHandler = ({ formData, children }: SignupHandlerProps) => {
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [verificationSent, setVerificationSent] = useState(false);
    const [toast, setToast] = useState<{
        message: string;
        type: 'info' | 'success' | 'error';
        isVisible: boolean;
    }>({
        message: '',
        type: 'info',
        isVisible: false
    });

    const showToast = (message: string, type: 'info' | 'success' | 'error') => {
        setToast({ message, type, isVisible: true });
        // Hide toast after 3 seconds
        setTimeout(() => {
            setToast(prev => ({ ...prev, isVisible: false }));
        }, 3000);
    };

    const validateForm = () => {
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

    const createFirebaseUser = async () => {
        const { user } = await createUserWithEmailAndPassword(
            auth,
            formData.email,
            formData.password
        );

        if (formData.displayName) {
            await updateProfile(user, {
                displayName: formData.displayName
            });
        }

        return user;
    };

    const clearToast = () => {
        setToast(prev => ({ ...prev, isVisible: false }));
    };

    const handleBackendUserCreation = async (user: any) => {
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
                ein: formData.ein || undefined
            });

            await sendEmailVerification(user);
            setVerificationSent(true);
            showToast('Successfully onboarded!', 'success');
        } catch (error: any) {
            clearToast();
            if (error.response?.data?.message?.includes('Invalid address')) {
                setError('Could not validate the provided address. Please check and try again.');
            }
            throw error;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!validateForm()) {
            setLoading(false);
            return;
        }

        try {
            showToast('Creating account...', 'info');
            const user = await createFirebaseUser();
            try {
                await handleBackendUserCreation(user);
            } catch (backendError: any) {
                clearToast();
                await user.delete();
                if (backendError.response?.status === 422) {
                    setError('Could not validate the provided address. Please check and try again.');
                } else if (backendError.response?.status === 409) {
                    setError(backendError.response?.data?.message || 'An account already exists with this ID. Please try logging in.');
                } else {
                    setError('Failed to complete signup. Please try again.');
                }
                setLoading(false);
                return;
            }
        } catch (err: any) {
            clearToast();
            if (err.user) {
                await err.user.delete();
            }
            if (err.code === 'auth/email-already-in-use') {
                setError('The provided email address is already in use with an associated account');
            } else {
                setError(err.message || 'Failed to create an account');
            }
            setLoading(false);
            return;
        }

        setLoading(false);
    };

    return (
        <>
            <Toast {...toast} />
            {children(error, loading, verificationSent, handleSubmit)}
        </>
    );
};

export default SignupHandler; 