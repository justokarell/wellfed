import React, { useState, useCallback, useRef } from 'react';
import { useDebounce } from '../../../hooks/useDebounce';
import styles from '../../../styles/EinLookupAutocomplete.module.css';
import { fetchOrgSuggestions } from '../services/orgNameLookupApi';
import { ExemptOrgAutocompleteLookupDTO } from '../types/ExemptOrgAutocompleteLookupDTO';

interface OrgNameLookupAutocompleteProps {
    state: string;
    value: string;
    onChange: (value: string) => void;
    onSelect: (org: ExemptOrgAutocompleteLookupDTO) => void;
}

const RATE_LIMIT_MS = 500;

export const OrgNameLookupAutocomplete: React.FC<OrgNameLookupAutocompleteProps> = ({
    state,
    value,
    onChange,
    onSelect,
}) => {
    const [suggestions, setSuggestions] = useState<ExemptOrgAutocompleteLookupDTO[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const lastRequestTime = useRef<number>(0);

    const debouncedOrgLookup = useDebounce(async (orgName: string) => {
        if (!orgName) {
            setSuggestions([]);
            setError(null);
            return;
        }

        if (!state) {
            setError('State must be selected');
            setSuggestions([]);
            return;
        }

        const now = Date.now();
        const timeSinceLastRequest = now - lastRequestTime.current;
        if (timeSinceLastRequest < RATE_LIMIT_MS) {
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            lastRequestTime.current = now;
            const data = await fetchOrgSuggestions(state, orgName);
            setSuggestions(data);
            setShowDropdown(true);
        } catch (error) {
            console.error('Error fetching organization suggestions:', error);
            setSuggestions([]);
            if (error instanceof Error) {
                setError(error.message);
            }
        } finally {
            setIsLoading(false);
        }
    }, 250);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        onChange(newValue);
        debouncedOrgLookup(newValue);
    }, [onChange, debouncedOrgLookup]);

    const handleSelectOrg = useCallback((org: ExemptOrgAutocompleteLookupDTO) => {
        onChange(org.name);
        setSuggestions([]);
        setShowDropdown(false);
        onSelect(org);
    }, [onChange, onSelect]);

    return (
        <div className={styles.container}>
            <div className={styles.inputWrapper}>
                <input
                    type="text"
                    value={value}
                    onChange={handleInputChange}
                    placeholder={state ? "Enter organization name" : "Select a state first"}
                    className={`${styles.input} ${!state ? styles.disabled : ''}`}
                    disabled={!state}
                    onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                />
                {isLoading && <div className={styles.spinner} />}
            </div>

            {error && <div className={styles.error}>{error}</div>}

            {showDropdown && suggestions.length > 0 && (
                <div className={styles.dropdown}>
                    {suggestions.map((org) => (
                        <div
                            key={org.ein}
                            className={styles.suggestion}
                            onClick={() => handleSelectOrg(org)}
                        >
                            <div className={styles.orgName}>{org.name}</div>
                            <div className={styles.orgEin}>{org.ein}</div>
                            {org.address && (
                                <div className={styles.orgAddress}>{org.address}</div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}; 