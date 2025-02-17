import { useState, useMemo, useRef, useEffect } from 'react';
import styles from '../../../styles/Donate.module.css';

interface FilterBarProps {
    onFilterChange: (selectedTypes: string[]) => void;
    onWellFedFilterChange: (showOnlyActive: boolean) => void;
    showOnlyActiveWellFed: boolean;
    locations: Array<{
        nteeCdDescription: string;
    }>;
    userLocation: [number, number] | null;
    onFindMe: () => void;
}

const FilterBar = ({ onFilterChange, onWellFedFilterChange, showOnlyActiveWellFed, locations, userLocation, onFindMe }: FilterBarProps) => {
    const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const availableTypes = useMemo(() => {
        const typeMap = new Map<string, string>();

        locations.forEach(location => {
            const [code, description] = location.nteeCdDescription.split(' - ');
            typeMap.set(code, description);
        });

        return Array.from(typeMap.entries())
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([code, description]) => ({
                code,
                description
            }));
    }, [locations]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleTypeToggle = (type: string) => {
        const newTypes = selectedTypes.includes(type)
            ? selectedTypes.filter(t => t !== type)
            : [...selectedTypes, type];

        setSelectedTypes(newTypes);
        onFilterChange(newTypes);
    };

    const handleClearFilters = () => {
        setSelectedTypes([]);
        onFilterChange([]);
    };

    return (
        <div className={styles.filterBarNew}>
            <div className={styles.filterControls}>
                <div className={styles.filterDropdown} ref={dropdownRef}>
                    <button
                        className={styles.dropdownButton}
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                        Type
                        {selectedTypes.length > 0 && (
                            <span className={styles.filterCount}>
                                {selectedTypes.length}
                            </span>
                        )}
                        <span className={styles.dropdownArrow}>▼</span>
                    </button>

                    {isDropdownOpen && (
                        <div className={styles.dropdownContent}>
                            {availableTypes.map(({ code, description }) => (
                                <label key={code} className={styles.dropdownItem}>
                                    <input
                                        type="checkbox"
                                        checked={selectedTypes.includes(code)}
                                        onChange={() => handleTypeToggle(code)}
                                    />
                                    <span>{`${code} - ${description}`}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                <div className={styles.wellFedFilter}>
                    <label className={styles.wellFedFilterLabel}>
                        <input
                            type="checkbox"
                            checked={showOnlyActiveWellFed}
                            onChange={(e) => onWellFedFilterChange(e.target.checked)}
                        />
                        <span>WellFed Non-Profits Accepting Donations</span>
                    </label>
                </div>

                {selectedTypes.length > 0 && (
                    <button
                        onClick={handleClearFilters}
                        className={styles.clearFiltersButton}
                    >
                        Clear All
                    </button>
                )}

                <button
                    onClick={onFindMe}
                    className={styles.findMeButton}
                    disabled={!userLocation}
                >
                    Find Me!
                </button>
            </div>
        </div>
    );
};

export default FilterBar; 