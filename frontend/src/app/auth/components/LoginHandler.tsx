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

/**
 * Component that handles the login process and form submission
 * Works with the improved AuthContext that includes caching
 */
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
            // Call the login function from AuthContext
            await login(formData.email, formData.password);

            // Get redirect path from session storage or use default
            const redirectPath = sessionStorage.getItem('redirectAfterLogin') || '/profile';
            sessionStorage.removeItem('redirectAfterLogin');

            // Navigate to the appropriate page
            await router.replace(redirectPath);
        } catch (err: any) {
            // Error is already handled by our central error handler in AuthContext
            setError(err.message || 'Failed to log in');
            setIsLoggingIn(false);
        } finally {
            setLoading(false);
        }
    };

    return <>{children(error, loading, handleSubmit)}</>;
};

export default LoginHandler; 