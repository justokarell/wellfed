import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/src/context/AuthContext';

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
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setIsLoggingIn(true);

        try {
            // Clear any existing data before new login
            localStorage.clear();
            sessionStorage.clear();

            // Wait for the full login process to complete
            await login(formData.email, formData.password);
            
            // Only redirect after we have confirmation that everything is set up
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