import React from 'react';
import styles from '@/src/styles/Tooltip.module.css';

interface TooltipProps {
    text: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ text }) => (
    <span className={styles.tooltipContainer}>
        <span className={styles.tooltipIcon}>?</span>
        <span className={styles.tooltipText}>{text}</span>
    </span>
); 