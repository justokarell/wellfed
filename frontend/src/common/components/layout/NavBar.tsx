import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '@/src/styles/NavBar.module.css';
import { useTheme } from '@/src/context/ThemeContext';
import { useAuth } from '@/src/context/AuthContext';
import { BusinessStatus } from '@/src/types/BusinessStatus';
import { useRouter } from 'next/router';

interface NavBarProps {
  isHomePage?: boolean;
}

const NavBar: React.FC<NavBarProps> = ({ isHomePage = false }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  const { currentUser, logout, businessStatus } = useAuth();
  const router = useRouter();

  const canPostDonations =
    (businessStatus !== BusinessStatus.NON_PROFIT_VERIFIED && 
     businessStatus !== BusinessStatus.NON_PROFIT_UNVERIFIED);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
    }
  };

  const navbarClasses = `${styles.navbar} ${!isDarkMode ? 'light-mode' : ''} ${
    isHomePage ? styles.homeNavbar : ''
  } ${isScrolled ? styles.scrolled : ''}`;

  return (
    <nav className={navbarClasses}>
      <div className={styles.container}>
        <Link href="/" className={styles.logoContainer}>
          <span className={styles.logo}>WellFed</span>
        </Link>

        <div className={styles.navLinks}>
          <Link href="/donation-map" className={styles.link}>Donation Map</Link>
          {canPostDonations && (
            <Link href="/post-donation" className={styles.link}>Post Donation</Link>
          )}
          <Link href="/about-us" className={styles.link}>About Us</Link>
          <Link href="/faq" className={styles.link}>FAQ</Link>
          <div
            className={styles.dropdownContainer}
            onMouseEnter={() => setIsDropdownOpen(true)}
            onMouseLeave={() => setIsDropdownOpen(false)}
          >
            <span className={styles.link}>
              How it Works
              <svg
                className={`${styles.dropdownArrow} ${isDropdownOpen ? styles.dropdownArrowOpen : ''}`}
                width="12"
                height="12"
                viewBox="0 0 12 12"
              >
                <path
                  d="M2 4L6 8L10 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
            </span>

            {isDropdownOpen && (
              <div className={styles.dropdownMenu}>
                <Link href="/how-it-works" className={styles.dropdownItem}>How It Works</Link>
                <Link href="/how-to-post" className={styles.dropdownItem}>How To Post</Link>
                <Link href="/enhanced-tax-deductions" className={styles.dropdownItem}>Enhanced Tax Deductions</Link>
                <Link href="/pricing" className={styles.dropdownItem}>Pricing</Link>
              </div>
            )}
          </div>
        </div>

        <div className={styles.authButtons}>
          {currentUser ? (
            <>
              <Link href="/profile" className={styles.profileLink}>
                My Profile
              </Link>
              <button onClick={handleLogout} className={styles.logoutButton}>
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.loginButton}>
                Log in
              </Link>
              <Link href="/signup" className={styles.signupButton}>
                Sign up
              </Link>
            </>
          )}
          <div className={styles.separator}></div>
          <div className={styles.themeButtons}>
            <button
              onClick={() => toggleTheme(false)}
              className={`${styles.themeToggle} ${!isDarkMode ? styles.active : ''}`}
              title="Light Mode"
            >
              <Image
                src="/images/Light Mode Icon.svg"
                alt="Light Mode"
                width={24}
                height={24}
                className={styles.themeIcon}
              />
            </button>
            <button
              onClick={() => toggleTheme(true)}
              className={`${styles.themeToggle} ${isDarkMode ? styles.active : ''}`}
              title="Dark Mode"
            >
              <Image
                src="/images/Dark Mode Icon.svg"
                alt="Dark Mode"
                width={24}
                height={24}
                className={`${styles.themeIcon} ${styles.darkModeIcon}`}
              />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
