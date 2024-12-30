import { useState, useMemo } from 'react';
import styles from '../styles/Donate.module.css';

interface FilterBarProps {
    onFilterChange: (selectedTypes: string[]) => void;
    locations: Array<{
        nteeCdDescription: string;
    }>;
}

const FilterBar = ({ onFilterChange, locations }: FilterBarProps) => {
    const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

    // Get unique NTEE types with their descriptions
    const availableTypes = useMemo(() => {
        const typeMap = new Map<string, string>();

        locations.forEach(location => {
            const [code, description] = location.nteeCdDescription.split(' - ');
            typeMap.set(code, description);
        });

        return Array.from(typeMap.entries()).map(([code, description]) => ({
            code,
            description
        }));
    }, [locations]);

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
        <div className={styles.filterBar}>
            <div className={styles.filterHeader}>
                <h3>Filter by Type</h3>
                {selectedTypes.length > 0 && (
                    <button
                        onClick={handleClearFilters}
                        className={styles.clearFiltersButton}
                    >
                        Clear Filters
                    </button>
                )}
            </div>
            <div className={styles.filterOptions}>
                {availableTypes.map(({ code, description }) => (
                    <label key={code} className={styles.filterOption}>
                        <input
                            type="checkbox"
                            checked={selectedTypes.includes(code)}
                            onChange={() => handleTypeToggle(code)}
                        />
                        <span>{`${code} - ${description}`}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export default FilterBar; 