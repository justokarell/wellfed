import { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile, sendEmailVerification } from 'firebase/auth';
import { auth } from '../config/firebase';
import { validatePassword } from '../utils/passwordValidation';
import { createBackendUser } from '../services/userApi';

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

    const handleBackendUserCreation = async (user: any) => {
        await createBackendUser({
            firebaseUid: user.uid,
            email: user.email,
            displayName: user.displayName,
            emailVerified: user.emailVerified,
            street: formData.street,
            city: formData.city,
            state: formData.state,
            zip: formData.zip
        });

        await sendEmailVerification(user);
        setVerificationSent(true);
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
            const user = await createFirebaseUser();
            try {
                await handleBackendUserCreation(user);
            } catch (backendError: any) {
                await user.delete();
                throw new Error(backendError.response?.data?.message || 'Failed to complete signup. Please try again.');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to create an account');
            console.error(err);
        }

        setLoading(false);
    };

    return <>{children(error, loading, verificationSent, handleSubmit)}</>;
};

export default SignupHandler; 