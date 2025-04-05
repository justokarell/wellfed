import React from 'react';
import { FaUserCheck, FaTimesCircle } from 'react-icons/fa';
import { RiMailCheckFill, RiUserShared2Line } from 'react-icons/ri';
import { MdEditDocument, MdOutgoingMail } from 'react-icons/md';
import styles from '@/src/styles/Profile.module.css';

/**
 * Returns the appropriate verification icon based on the donation verification status
 */
export const getVerificationIcon = (status: string) => {
    switch (status) {
        case 'VERIFIED_BY_NONPROFIT':
            return <FaUserCheck className={styles.verifiedIcon} />;
        case 'VERIFIED_BY_EMAIL':
            return <RiMailCheckFill className={styles.emailVerifiedIcon} />;
        case 'SELF_VERIFIED':
            return <MdEditDocument className={styles.selfVerifiedIcon} />;
        case 'PENDING_EMAIL':
            return <MdOutgoingMail className={styles.pendingEmailIcon} />;
        case 'PENDING_NONPROFIT':
            return <RiUserShared2Line className={styles.pendingNonprofitIcon} />;
        case 'UNVERIFIED':
            return <FaTimesCircle className={styles.unverifiedIcon} />;
        default:
            return <FaTimesCircle className={styles.unverifiedIcon} />;
    }
}; 