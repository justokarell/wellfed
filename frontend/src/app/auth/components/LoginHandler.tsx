import { useState } from 'react';
import { useRouter } from 'next/router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/src/config/firebase';

interface LoginHandlerProps {
    formData: {
        email: string;
        password: string;
    };
    setIsLoggingIn: (value: boolean) => void;
    children: (error: string, loading: boolean, handleSubmit: (e: React.FormEvent) => Promise<void>) => React.ReactNode;
}

const LoginHandler = ({ formData, children, setIsLoggingIn }: LoginHandlerProps) => {
    const router = useRouter();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setIsLoggingIn(true);

        try {
            // Clear any existing data before new login
            localStorage.clear();
            sessionStorage.clear();

            const { user } = await signInWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );

            if (!user.emailVerified) {
                throw new Error('Please verify your email before logging in');
            }

            await router.replace('/profile');
        } catch (err: any) {
            if (err.code === 'auth/invalid-credential') {
                setError('Invalid username or password');
            } else {
                setError(err.message || 'Failed to log in');
            }
            setIsLoggingIn(false);
        }

        setLoading(false);
    };

    return <>{children(error, loading, handleSubmit)}</>;
};

export default LoginHandler; 