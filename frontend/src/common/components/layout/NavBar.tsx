import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '@/src/styles/NavBar.module.css';
import { useTheme } from '@/src/context/ThemeContext';
import { useAuth } from '@/src/context/AuthContext';
import { BusinessStatus } from '@/src/types/BusinessStatus';
import { useRouter } from 'next/router';
import { FaSun, FaMoon, FaBars, FaTimes } from 'react-icons/fa';

interface NavBarProps {
  isHomePage?: boolean;
}

const NavBar: React.FC<NavBarProps> = ({ isHomePage = false }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  const { currentUser, logout, businessStatus } = useAuth();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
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
          <div 
            className={styles.themeToggleContainer} 
            onClick={() => toggleTheme(!isDarkMode)}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            <FaSun className={styles.sunIcon} />
            <FaMoon className={styles.moonIcon} />
            <div className={`${styles.toggleSlider} ${isDarkMode ? styles.dark : ''}`}>
            </div>
          </div>
        </div>

        <button 
          className={styles.mobileMenuButton}
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
        >
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <div className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
        <Link href="/donation-map" className={styles.mobileMenuItem} onClick={toggleMobileMenu}>
          Donation Map
        </Link>
        {canPostDonations && (
          <Link href="/post-donation" className={styles.mobileMenuItem} onClick={toggleMobileMenu}>
            Post Donation
          </Link>
        )}
        <Link href="/about-us" className={styles.mobileMenuItem} onClick={toggleMobileMenu}>
          About Us
        </Link>
        <Link href="/faq" className={styles.mobileMenuItem} onClick={toggleMobileMenu}>
          FAQ
        </Link>
        <Link href="/how-it-works" className={styles.mobileMenuItem} onClick={toggleMobileMenu}>
          How It Works
        </Link>
        <Link href="/pricing" className={styles.mobileMenuItem} onClick={toggleMobileMenu}>
          Pricing
        </Link>
        
        {currentUser ? (
          <>
            <Link href="/profile" className={styles.mobileMenuItem} onClick={toggleMobileMenu}>
              My Profile
            </Link>
            <div className={styles.mobileMenuItem} onClick={() => { handleLogout(); toggleMobileMenu(); }}>
              Log Out
            </div>
          </>
        ) : (
          <div className={styles.authButtons}>
            <Link href="/login" className={styles.loginButton} onClick={toggleMobileMenu}>
              Log In
            </Link>
            <Link href="/signup" className={styles.signupButton} onClick={toggleMobileMenu}>
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
