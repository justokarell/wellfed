import React, {useEffect, useState} from 'react';
import {useRouter} from 'next/router';
import styles from '../../../styles/Signup.module.css';
import {validatePassword} from '@/src/common/utils/passwordValidation';
import {FaArrowLeft, FaArrowRight, FaBuilding, FaHandHoldingHeart} from 'react-icons/fa';

// Types for our multi-step form
export interface SignupFormData {
    userType: 'for-profit' | 'nonprofit' | '';
    isRegisteredNonprofit: boolean | null;
    isRegisteredBusiness: boolean | null;
    addNotificationPeople: boolean | null;
    newEmail?: string;
    ein: string;
    displayName: string;
    email: string;
    password: string;
    confirmPassword: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    phone: string;
    notificationEmails: string[];
}

// Step interface for better typing
interface Step {
    title: string;
    subtitle?: string;
    component: React.ReactNode;
}

interface SignupStepsProps {
    onSubmit: (formData: SignupFormData) => Promise<void>;
    error: string;
    loading: boolean;
    resetError?: () => void; // Optional function to reset error state
}

const SignupSteps: React.FC<SignupStepsProps> = ({onSubmit, error, loading, resetError}) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState<SignupFormData>({
        userType: '',
        isRegisteredNonprofit: null,
        isRegisteredBusiness: null,
        addNotificationPeople: null,
        ein: '',
        displayName: '',
        email: '',
        password: '',
        confirmPassword: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        phone: '',
        notificationEmails: []
    });
    const [einFormatted, setEinFormatted] = useState('');
    const [einError, setEinError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const router = useRouter();

    // Format EIN with hyphen (XX-XXXXXXX)
    useEffect(() => {
        if (formData.ein) {
            const digits = formData.ein.replace(/\D/g, '');
            if (digits.length <= 2) {
                setEinFormatted(digits);
            } else {
                setEinFormatted(`${digits.substring(0, 2)}-${digits.substring(2, 9)}`);
            }

            // Store raw digits in the actual formData
            setFormData(prev => ({...prev, ein: digits}));
        } else {
            setEinFormatted('');
        }
    }, [formData.ein]);

    // Handle input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;

        if (name === 'ein') {
            // Handle special case for EIN formatting
            const digits = value.replace(/\D/g, '').substring(0, 9);
            setFormData(prev => ({...prev, ein: digits}));
        } else if (name === 'phone') {
            // Format phone number as (XXX)-XXX-XXXX
            const formattedPhone = formatPhoneNumber(value);
            setFormData(prev => ({...prev, [name]: formattedPhone}));
        } else {
            setFormData(prev => ({...prev, [name]: value}));

            // Check password matching when either password field changes
            if (name === 'password' || name === 'confirmPassword') {
                const currentPassword = name === 'password' ? value : formData.password;
                const currentConfirmPassword = name === 'confirmPassword' ? value : formData.confirmPassword;

                if (currentConfirmPassword && currentPassword !== currentConfirmPassword) {
                    setPasswordError('Passwords do not match');
                } else {
                    setPasswordError('');
                }
            }
        }
    };

    // Format phone number as (XXX)-XXX-XXXX
    const formatPhoneNumber = (value: string): string => {
        // Strip all non-digits
        const digits = value.replace(/\D/g, '');

        // Return empty if no digits
        if (!digits.length) return '';

        // Format based on length
        if (digits.length <= 3) {
            return `(${digits}`;
        } else if (digits.length <= 6) {
            return `(${digits.substring(0, 3)})-${digits.substring(3)}`;
        } else {
            return `(${digits.substring(0, 3)})-${digits.substring(3, 6)}-${digits.substring(6, 10)}`;
        }
    };

    // User type selection with reset of previous answers
    const handleUserTypeSelect = (type: 'for-profit' | 'nonprofit') => {
        setFormData(prev => ({
            ...prev,
            userType: type,
            // Reset previous answers when selecting user type
            isRegisteredBusiness: null,
            isRegisteredNonprofit: null
        }));
        setCurrentStep(currentStep + 1);
    };

    // Back to user type selection - should reset relevant state
    const backToUserTypeSelection = () => {
        setFormData(prev => ({
            ...prev,
            isRegisteredBusiness: null,
            isRegisteredNonprofit: null
        }));
        setCurrentStep(0);
    };

    // Handle yes/no questions
    const handleBooleanSelect = (name: keyof SignupFormData, value: boolean) => {
        setFormData(prev => ({...prev, [name]: value}));

        // If they're not a registered nonprofit, show message and return to user type selection
        if (name === 'isRegisteredNonprofit' && !value) {
            // We'll handle this later with a message and redirection
            return;
        }

        setCurrentStep(currentStep + 1);
    };

    // Validate email format - use the same validation from ProfileService
    const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // Add notification email
    const addNotificationEmail = (email: string) => {
        if (email && !formData.notificationEmails.includes(email)) {
            // Check if email is valid
            if (!isValidEmail(email)) {
                alert('Please enter a valid email address');
                return;
            }

            // Limit to maximum of 6 emails like in ProfileService
            if (formData.notificationEmails.length >= 6) {
                alert('Maximum 6 email addresses allowed');
                return;
            }

            setFormData(prev => ({
                ...prev,
                notificationEmails: [...prev.notificationEmails, email]
            }));
        }
    };

    // Remove notification email
    const removeNotificationEmail = (email: string) => {
        setFormData(prev => ({
            ...prev,
            notificationEmails: prev.notificationEmails.filter(e => e !== email)
        }));
    };

    // Move to the next step
    const nextStep = () => {
        // Check if current step is the Account Info step
        const currentComponent = steps[currentStep]?.component;
        if (currentComponent === AccountInfoStep) {
            // Validate that passwords match
            if (formData.password !== formData.confirmPassword) {
                setPasswordError('Passwords do not match');
                return;
            }

            // Add full password validation
            const passwordValidation = validatePassword(formData.password);
            if (!passwordValidation.isValid) {
                setPasswordError(passwordValidation.errors.join('\n'));
                return;
            }

            // Clear password error if no issues
            setPasswordError('');
        }

        // Reset errors when moving between steps
        if (resetError) {
            resetError();
        }

        // Add validation here as needed before moving to next step
        setCurrentStep(currentStep + 1);
    };

    // Move to the previous step
    const prevStep = () => {
        // Reset errors when moving between steps
        if (resetError) {
            resetError();
        }

        setCurrentStep(currentStep - 1);
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSubmit(formData);
    };

    // Common step components - UserType Selection
    const UserTypeStep = (
        <div className={styles.cardStep}>
            <h2 className={styles.stepTitle}>I am a...</h2>
            <div className={styles.userTypeContainer}>
                <div
                    className={styles.userTypeCard}
                    onClick={() => handleUserTypeSelect('for-profit')}
                >
                    <FaBuilding className={styles.userTypeIcon}/>
                    <h3>For-profit Business</h3>
                    <p>I want to donate food and receive tax benefits</p>
                </div>
                <div
                    className={styles.userTypeCard}
                    onClick={() => handleUserTypeSelect('nonprofit')}
                >
                    <FaHandHoldingHeart className={styles.userTypeIcon}/>
                    <h3>Nonprofit</h3>
                    <p>I want to receive food donations</p>
                </div>
            </div>
        </div>
    );

    // Nonprofit registration status
    const NonprofitRegistrationStep = (
        <div className={styles.cardStep}>
            <h2 className={styles.stepTitle}>Nonprofit Status</h2>
            <p className={styles.stepSubtitle}>Are you a registered 501(c)(3) nonprofit organization?</p>

            <div className={styles.choiceContainer}>
                <button
                    type="button"
                    className={styles.choiceButton}
                    onClick={() => handleBooleanSelect('isRegisteredNonprofit', true)}
                >
                    Yes
                </button>
                <button
                    type="button"
                    className={styles.choiceButton}
                    onClick={() => {
                        // Show message for non-registered nonprofits
                        setFormData(prev => ({...prev, isRegisteredNonprofit: false}));
                        // We'll handle the message display in the steps logic
                    }}
                >
                    No
                </button>
            </div>

            {formData.isRegisteredNonprofit === false && (
                <div className={styles.errorMessage}>
                    <p>Currently, only registered nonprofits can accept donations.
                        Contact <strong>justo@wellfed.io</strong> for assistance.</p>
                </div>
            )}

            <div className={styles.navigationButtons}>
                <button
                    type="button"
                    className={styles.backButton}
                    onClick={backToUserTypeSelection}
                >
                    <FaArrowLeft/> Back
                </button>
            </div>
        </div>
    );

    // EIN verification
    const EinVerificationStep = (
        <div className={styles.cardStep}>
            <h2 className={styles.stepTitle}>EIN Verification</h2>
            <p className={styles.stepSubtitle}>Enter your organization's EIN number</p>

            <div className={styles.inputGroup}>
                <label htmlFor="ein">EIN Number</label>
                <input
                    type="text"
                    id="ein"
                    name="ein"
                    value={einFormatted}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="XX-XXXXXXX"
                    required
                />
                {einError && <p className={styles.fieldError}>{einError}</p>}
            </div>

            <div className={styles.navigationButtons}>
                <button
                    type="button"
                    className={styles.backButton}
                    onClick={prevStep}
                >
                    <FaArrowLeft/> Back
                </button>
                <button
                    type="button"
                    className={styles.nextButton}
                    onClick={nextStep}
                    disabled={formData.ein.length !== 9}
                >
                    Next <FaArrowRight/>
                </button>
            </div>
        </div>
    );

    // For-profit business verification
    const BusinessVerificationStep = (
        <div className={styles.cardStep}>
            <h2 className={styles.stepTitle}>Business Verification</h2>
            <p className={styles.stepSubtitle}>Are you a registered business?</p>

            <div className={styles.choiceContainer}>
                <button
                    type="button"
                    className={styles.choiceButton}
                    onClick={() => handleBooleanSelect('isRegisteredBusiness', true)}
                >
                    Yes
                </button>
                <button
                    type="button"
                    className={styles.choiceButton}
                    onClick={() => {
                        // Show message for non-registered businesses
                        setFormData(prev => ({...prev, isRegisteredBusiness: false}));
                        // We'll handle the message display in the steps logic
                    }}
                >
                    No
                </button>
            </div>

            {formData.isRegisteredBusiness === false && (
                <div className={styles.errorMessage}>
                    <p>Currently we only handle registered businesses. But if you're looking for a place to donate food,
                        see City Harvest's Food Pantry Map!</p>
                    <a
                        href="https://www.cityharvest.org/food-map/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.externalLink}
                    >
                        View Food Pantry Map
                    </a>
                </div>
            )}

            <div className={styles.navigationButtons}>
                <button
                    type="button"
                    className={styles.backButton}
                    onClick={backToUserTypeSelection}
                >
                    <FaArrowLeft/> Back
                </button>
            </div>
        </div>
    );

    // Account information step
    const AccountInfoStep = (
        <div className={styles.cardStep}>
            <h2 className={styles.stepTitle}>Account Information</h2>
            <p className={styles.stepSubtitle}>Create your account credentials</p>

            <div className={styles.inputGroup}>
                <label htmlFor="displayName">Display Name</label>
                <input
                    type="text"
                    id="displayName"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="How should we call you?"
                    required
                />
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="email">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={styles.input}
                    required
                />
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="password">Password</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`${styles.input} ${passwordError ? styles.inputError : ''}`}
                    required
                />
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`${styles.input} ${passwordError ? styles.inputError : ''}`}
                    required
                />
                {passwordError && (
                    <div className={styles.errorMessage}>
                        {passwordError.split('\n').map((err, index) => (
                            <p key={index}>{err}</p>
                        ))}
                    </div>
                )}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="phone">Phone Number (optional)</label>
                <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="(123) 456-7890"
                />
            </div>

            <div className={styles.navigationButtons}>
                <button
                    type="button"
                    className={styles.backButton}
                    onClick={prevStep}
                >
                    <FaArrowLeft/> Back
                </button>
                <button
                    type="button"
                    className={styles.nextButton}
                    onClick={nextStep}
                    disabled={!formData.displayName || !formData.email || !formData.password || !formData.confirmPassword || !!passwordError}
                >
                    Next <FaArrowRight/>
                </button>
            </div>
        </div>
    );

    // Location information step
    const LocationStep = (
        <div className={styles.cardStep}>
            <h2 className={styles.stepTitle}>Location</h2>
            <p className={styles.stepSubtitle}>
                {formData.userType === 'nonprofit'
                    ? 'Where should donors bring food?'
                    : 'Where can nonprofits find you?'}
            </p>

            <div className={styles.inputGroup}>
                <label htmlFor="street">Street Address</label>
                <input
                    type="text"
                    id="street"
                    name="street"
                    value={formData.street}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="1234 Main St"
                    required
                />
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="city">City</label>
                <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className={styles.input}
                    required
                />
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="state">State</label>
                <input
                    type="text"
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="e.g. CA"
                    required
                />
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="zip">ZIP Code</label>
                <input
                    type="text"
                    id="zip"
                    name="zip"
                    value={formData.zip}
                    onChange={handleChange}
                    className={styles.input}
                    pattern="[0-9]{5}"
                    title="Five digit zip code"
                    required
                />
            </div>

            {error && formData.userType === 'for-profit' && (
                <div className={styles.error}>
                    {error.split('\n').map((err, index) => (
                        <p key={index}>{err}</p>
                    ))}
                </div>
            )}

            <div className={styles.navigationButtons}>
                <button
                    type="button"
                    className={styles.backButton}
                    onClick={prevStep}
                >
                    <FaArrowLeft/> Back
                </button>

                {formData.userType === 'nonprofit' ? (
                    <button
                        type="button"
                        className={styles.nextButton}
                        onClick={nextStep}
                        disabled={!formData.street || !formData.city || !formData.state || !formData.zip}
                    >
                        Next <FaArrowRight/>
                    </button>
                ) : (
                    <button
                        type="button"
                        className={styles.submitButton}
                        onClick={(e) => {
                            e.preventDefault();
                            handleSubmit(e as any);
                        }}
                        disabled={!formData.street || !formData.city || !formData.state || !formData.zip || loading}
                    >
                        {loading ? 'Creating Account...' : 'Complete Setup'}
                    </button>
                )}
            </div>
        </div>
    );

    // Additional people for nonprofits step
    const AdditionalPeopleStep = (
        <div className={styles.cardStep}>
            <h2 className={styles.stepTitle}>Additional People To Be Notified</h2>
            <p className={styles.stepSubtitle}>Do you want others to be able to verify donation receipts?</p>
            <p className={styles.helpText}>Add up to 6 email addresses that will receive donation notifications.</p>

            <div className={styles.choiceContainer}>
                <button
                    type="button"
                    className={`${styles.choiceButton} ${formData.addNotificationPeople === true ? styles.choiceButtonSelected : ''}`}
                    onClick={() => {
                        setFormData(prev => ({...prev, addNotificationPeople: true}));
                        // Don't advance yet, show the email input fields
                    }}
                >
                    Yes
                </button>
                <button
                    type="button"
                    className={`${styles.choiceButton} ${formData.addNotificationPeople === false ? styles.choiceButtonSelected : ''}`}
                    onClick={() => {
                        setFormData(prev => ({...prev, addNotificationPeople: false}));
                    }}
                >
                    No
                </button>
            </div>

            {error && (
                <div className={styles.error}>
                    {error.split('\n').map((err, index) => (
                        <p key={index}>{err}</p>
                    ))}
                </div>
            )}

            {/* Back button visible when no selection has been made yet */}
            {!formData.addNotificationPeople && (
                <div className={styles.navigationButtons}>
                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={prevStep}
                    >
                        <FaArrowLeft/> Back
                    </button>
                    {/* Complete Setup button for when user selects "No" */}
                    <button
                        type="button"
                        className={styles.submitButton}
                        onClick={(e) => {
                            e.preventDefault();
                            handleSubmit(e as any);
                        }}
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Complete Setup'}
                    </button>
                </div>
            )}

            {formData.addNotificationPeople && (
                <>
                    <div className={styles.emailListContainer}>
                        {formData.notificationEmails.map((email, index) => (
                            <div key={index} className={styles.emailItem}>
                                <span>{email}</span>
                                <button
                                    type="button"
                                    className={styles.removeButton}
                                    onClick={() => removeNotificationEmail(email)}
                                >
                                    ×
                                </button>
                            </div>
                        ))}

                        <div className={styles.addEmailForm}>
                            <input
                                type="email"
                                placeholder="Enter email address"
                                value={formData.newEmail || ''}
                                onChange={e => setFormData(prev => ({...prev, newEmail: e.target.value}))}
                                className={`${styles.input} ${
                                    formData.newEmail && !isValidEmail(formData.newEmail)
                                        ? styles.inputError
                                        : ''
                                }`}
                            />
                            <button
                                type="button"
                                className={styles.addButton}
                                onClick={() => {
                                    if (formData.newEmail) {
                                        addNotificationEmail(formData.newEmail);
                                        setFormData(prev => ({...prev, newEmail: ''}));
                                    }
                                }}
                            >
                                Add
                            </button>
                        </div>
                    </div>

                    <div className={styles.navigationButtons}>
                        <button
                            type="button"
                            className={styles.backButton}
                            onClick={prevStep}
                        >
                            <FaArrowLeft/> Back
                        </button>
                        <button
                            type="button"
                            className={styles.submitButton}
                            onClick={(e) => {
                                e.preventDefault();
                                handleSubmit(e as any);
                            }}
                            disabled={loading}
                        >
                            {loading ? 'Creating Account...' : 'Complete Setup'}
                        </button>
                    </div>
                </>
            )}
        </div>
    );

    // Define the steps based on user type
    let steps: Step[] = [
        {title: 'User Type', component: UserTypeStep}
    ];

    // Add additional steps based on user type
    if (formData.userType === 'nonprofit') {
        steps = [
            ...steps,
            {title: 'Nonprofit Status', component: NonprofitRegistrationStep},
            {title: 'EIN Verification', component: EinVerificationStep},
            {title: 'Account', component: AccountInfoStep},
            {title: 'Location', component: LocationStep},
            {title: 'Additional People', component: AdditionalPeopleStep}
        ];
    } else if (formData.userType === 'for-profit') {
        steps = [
            ...steps,
            {title: 'Business Status', component: BusinessVerificationStep},
            {title: 'Account', component: AccountInfoStep},
            {title: 'Location', component: LocationStep}
        ];
    }

    // Calculate progress percentage for the active steps
    const totalSteps = steps.length - 1;
    const progressPercentage = totalSteps > 0 ? ((currentStep) / totalSteps) * 100 : 0;

    return (
        <div className={styles.stepFormContainer}>
            {/* Progress bar */}
            <div className={styles.progressContainer}>
                <div
                    className={styles.progressBar}
                    style={{width: `${progressPercentage}%`}}
                ></div>
            </div>

            {/* Step indicator */}
            {currentStep > 0 && (
                <div className={styles.stepIndicator}>
                    Step {currentStep} of {steps.length - 1}
                </div>
            )}

            {/* Current step content */}
            {steps[currentStep]?.component}
        </div>
    );
};

export default SignupSteps; 