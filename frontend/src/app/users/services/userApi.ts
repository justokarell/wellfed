const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const createBackendUser = async (userData: {
    firebaseUid: string;
    email: string | null;
    displayName: string | null;
    emailVerified: boolean;
    street: string;
    city: string;
    state: string;
    zip: string;
    ein?: string;
}) => {
    const response = await fetch(`${API_BASE_URL}/users/create`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
    });

    if (!response.ok) {
        const errorData = await response.json();
        const error = new Error(errorData.message || 'Failed to create user');
        // Add response information to the error object
        (error as any).response = {
            status: response.status,
            data: errorData
        };
        throw error;
    }

    return response.json();
}; 