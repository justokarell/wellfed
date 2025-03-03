import { useState, useEffect } from 'react';
import styles from '../../../styles/Donate.module.css';
import { FaFilter } from 'react-icons/fa';

interface MobileFilterBarProps {
    onFilterChange: (selectedTypes: string[]) => void;
    onWellFedFilterChange: (showOnlyActive: boolean) => void;
    showOnlyActiveWellFed: boolean;
    availableTypes: Array<{
        code: string;
        description: string;
    }>;
    selectedTypes: string[];
    onFindMe: () => void;
}

const MobileFilterBar = ({
    onFilterChange,
    onWellFedFilterChange,
    showOnlyActiveWellFed,
    availableTypes,
    selectedTypes,
    onFindMe
}: MobileFilterBarProps) => {
    const [isOpen, setIsOpen] = useState(false);
    
    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest(`.${styles.mobileFilterBar}`) && isOpen) {
                setIsOpen(false);
            }
        };
        
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);
    
    const handleTypeToggle = (type: string) => {
        const newTypes = selectedTypes.includes(type)
            ? selectedTypes.filter(t => t !== type)
            : [...selectedTypes, type];
            
        onFilterChange(newTypes);
    };
    
    const handleClearFilters = () => {
        onFilterChange([]);
    };
    
    const toggleFilter = () => {
        setIsOpen(!isOpen);
        console.log("Filter toggled, new state:", !isOpen);
    };
    
    return (
        <div className={styles.mobileFilterBar}>
            <button 
                className={styles.mobileFilterButton}
                onClick={toggleFilter}
                aria-label="Toggle filters"
            >
                <FaFilter />
                {selectedTypes.length > 0 && (
                    <span className={styles.filterCount}>
                        {selectedTypes.length}
                    </span>
                )}
            </button>
            
            <div className={`${styles.mobileFilterDropdown} ${isOpen ? styles.open : ''}`}>
                <h3>Filter Options</h3>
                
                <div className={styles.mobileFilterSection}>
                    <h4>Organization Type</h4>
                    {availableTypes.map(({ code, description }) => (
                        <label key={code} className={styles.mobileFilterItem}>
                            <input
                                type="checkbox"
                                checked={selectedTypes.includes(code)}
                                onChange={() => handleTypeToggle(code)}
                            />
                            <span>{`${code} - ${description}`}</span>
                        </label>
                    ))}
                </div>
                
                <div className={styles.mobileFilterSection}>
                    <label className={styles.mobileFilterItem}>
                        <input
                            type="checkbox"
                            checked={showOnlyActiveWellFed}
                            onChange={(e) => onWellFedFilterChange(e.target.checked)}
                        />
                        <span>WellFed Non-Profits Accepting Donations</span>
                    </label>
                </div>
                
                <div className={styles.mobileFilterActions}>
                    {selectedTypes.length > 0 && (
                        <button
                            onClick={handleClearFilters}
                            className={styles.clearFiltersButton}
                        >
                            Clear All
                        </button>
                    )}
                    
                    <button
                        onClick={() => {
                            onFindMe();
                            setIsOpen(false);
                        }}
                        className={styles.findMeButton}
                    >
                        Find Me!
                    </button>
                    
                    <button
                        onClick={() => setIsOpen(false)}
                        className={styles.closeButton}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MobileFilterBar; 