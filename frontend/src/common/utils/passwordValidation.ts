interface PasswordValidationResult {
    isValid: boolean;
    errors: string[];
}

export const validatePassword = (password: string): PasswordValidationResult => {
    const errors: string[] = [];

    // Check minimum length
    if (password.length < 6) {
        errors.push('Password must be at least 6 characters long');
    }

    // Check maximum length
    if (password.length > 4096) {
        errors.push('Password must be less than 4096 characters long');
    }

    // Check for uppercase letter
    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }

    // Check for lowercase letter
    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }

    // Check for number
    if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number');
    }

    // Check for special character - using exact allowed characters
    if (!/[\^\$\*\.\[\]\{\}\(\)\?"!@#%&/\\,><':;|_~]/.test(password)) {
        errors.push('Password must contain at least one of the following special characters: (^ $ * . [ ] { } ( ) ? " ! @ # % & / \\ , > < \' : ; | _ ~)');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}; 