const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const createBackendUser = async (userData: {
    firebaseUid: string;
    email: string | null;
    displayName: string | null;
    emailVerified: boolean;
}) => {
    const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            firebaseUid: userData.firebaseUid,
            email: userData.email,
            displayName: userData.displayName || '',
            emailVerified: userData.emailVerified
        })
    });

    if (!response.ok) {
        throw new Error('Failed to create user in backend');
    }

    return response.json();
}; 