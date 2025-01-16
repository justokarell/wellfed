import React, { useState, useCallback, useRef } from 'react';
import { useDebounce } from '@/src/hooks/useDebounce';
import { fetchUserEinSuggestions } from '@/src/app/users/services/userApi';
import { UserAutocompleteLookupDTO } from '@/src/app/users/types/UserAutocompleteLookupDTO';
import styles from '@/src/styles/EinLookupAutocomplete.module.css';

interface UserLookupAutocompleteProps {
    onSelect: (email: string) => void;
    disabled?: boolean;
}

const RATE_LIMIT_MS = 500;

export const UserLookupAutocomplete: React.FC<UserLookupAutocompleteProps> = ({ onSelect, disabled }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState<UserAutocompleteLookupDTO[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const lastRequestTime = useRef<number>(0);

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
        debouncedLookup(value);
    }, [debouncedLookup]);

    const handleSelectUser = useCallback((user: UserAutocompleteLookupDTO) => {
        setSearchTerm(user.name);
        setSuggestions([]);
        setShowDropdown(false);
        onSelect(user.ein);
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
                <div
                    className={styles.dropdown}
                    style={{
                        background: 'var(--page-background)',
                        zIndex: 1050,
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                    }}
                >
                    {suggestions.map((user) => (
                        <div
                            key={user.ein}
                            className={styles.suggestion}
                            onClick={() => handleSelectUser(user)}
                            style={{
                                background: 'var(--page-background)'
                            }}
                        >
                            <div className={styles.orgName}>{user.name}</div>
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