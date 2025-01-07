import React, { useState, useCallback, useRef } from 'react';
import { useDebounce } from '../../../hooks/useDebounce';
import styles from '../../../styles/EinLookupAutocomplete.module.css';
import { fetchEinSuggestions } from '../services/einLookupAutocompleteApi';
import { ExemptOrgAutocompleteLookupDTO } from '../types/ExemptOrgAutocompleteLookupDTO';

interface EinLookupAutocompleteProps {
    onSelect: (org: ExemptOrgAutocompleteLookupDTO, state?: string) => void;
}

const RATE_LIMIT_MS = 500; // Rate limit of 500ms between requests

export const EinLookupAutocomplete: React.FC<EinLookupAutocompleteProps> = ({ onSelect }) => {
    const [ein, setEin] = useState('');
    const [suggestions, setSuggestions] = useState<ExemptOrgAutocompleteLookupDTO[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const lastRequestTime = useRef<number>(0);

    // Debounce the EIN lookup at 250ms
    const debouncedEinLookup = useDebounce(async (einValue: string) => {
        if (!einValue) {
            setSuggestions([]);
            return;
        }

        // Check if enough time has passed since the last request
        const now = Date.now();
        const timeSinceLastRequest = now - lastRequestTime.current;
        if (timeSinceLastRequest < RATE_LIMIT_MS) {
            return;
        }

        setIsLoading(true);
        try {
            lastRequestTime.current = now;
            const data = await fetchEinSuggestions(einValue);
            setSuggestions(data);
            setShowDropdown(true);
        } catch (error) {
            console.error('Error fetching EIN suggestions:', error);
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    }, 250);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setEin(value);
        debouncedEinLookup(value);
    }, [debouncedEinLookup]);

    const extractState = (address: string | null): string | undefined => {
        if (!address) return undefined;

        const parts = address.split(',');
        if (parts.length >= 3) {
            return parts[2].trim();
        }
        return undefined;
    };

    const handleSelectOrg = useCallback((org: ExemptOrgAutocompleteLookupDTO) => {
        setEin(org.ein);
        setSuggestions([]);
        setShowDropdown(false);

        const state = extractState(org.address);
        onSelect(org, state);
    }, [onSelect]);

    return (
        <div className={styles.container}>
            <div className={styles.inputWrapper}>
                <input
                    type="text"
                    value={ein}
                    onChange={handleInputChange}
                    placeholder="Enter EIN..."
                    className={styles.input}
                    onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                />
                {isLoading && <div className={styles.spinner} />}
            </div>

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