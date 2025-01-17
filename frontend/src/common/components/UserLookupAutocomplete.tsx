import React, { useState, useCallback, useRef } from 'react';
import { useDebounce } from '@/src/hooks/useDebounce';
import { fetchUserEinSuggestions } from '@/src/app/users/services/userApi';
import { UserAutocompleteLookupDTO } from '@/src/app/users/types/UserAutocompleteLookupDTO';
import einStyles from '@/src/styles/EinLookupAutocomplete.module.css';
import bulkStyles from '@/src/styles/BulkValidationUserLookupAutocomplete.module.css';

interface UserLookupAutocompleteProps {
    onSelect: (ein: string, name: string) => void;
    disabled?: boolean;
    variant?: 'default' | 'bulk';
}

const RATE_LIMIT_MS = 500;

export const UserLookupAutocomplete: React.FC<UserLookupAutocompleteProps> = ({
    onSelect,
    disabled,
    variant = 'default'
}) => {
    const styles = variant === 'bulk' ? bulkStyles : einStyles;
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState<UserAutocompleteLookupDTO[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const lastRequestTime = useRef<number>(0);
    const selectedUserName = useRef<string>('');

    const debouncedLookup = useDebounce(async (term: string) => {
        if (!term) {
            setSuggestions([]);
            return;
        }

        const now = Date.now();
        const timeSinceLastRequest = now - lastRequestTime.current;
        if (timeSinceLastRequest < RATE_LIMIT_MS) {
            return;
        }

        setIsLoading(true);
        try {
            lastRequestTime.current = now;
            const data = await fetchUserEinSuggestions(term);
            setSuggestions(data);
            setShowDropdown(true);
        } catch (error) {
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    }, 250);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (value !== selectedUserName.current) {
            onSelect('', '');
        }
        debouncedLookup(value);
    }, [debouncedLookup, onSelect]);

    const handleSelectUser = useCallback((user: UserAutocompleteLookupDTO) => {
        setSearchTerm(user.ein);
        selectedUserName.current = user.ein;
        setSuggestions([]);
        setShowDropdown(false);
        onSelect(user.ein, user.name);
    }, [onSelect]);

    return (
        <div className={styles.container}>
            <div className={styles.inputWrapper}>
                <input
                    type="text"
                    value={searchTerm}
                    onChange={handleInputChange}
                    placeholder="Search for a user"
                    className={styles.input}
                    disabled={disabled}
                    onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                />
                {isLoading && <div className={styles.spinner} />}
            </div>

            {showDropdown && suggestions.length > 0 && (
                <div className={styles.dropdown}>
                    {suggestions.map((user) => (
                        <div
                            key={user.ein}
                            className={styles.suggestion}
                            onClick={() => handleSelectUser(user)}
                        >
                            <div className={styles.orgName}>
                                {user.name}
                                <span className={styles.ein}>{user.ein}</span>
                            </div>
                            {user.address && (
                                <div className={styles.orgAddress}>{user.address}</div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}; 