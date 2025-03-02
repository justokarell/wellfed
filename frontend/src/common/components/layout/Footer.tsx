import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '@/src/styles/Footer.module.css';
import { useTheme } from '@/src/context/ThemeContext';
import {FaInstagram} from 'react-icons/fa';

interface FooterProps {
  transparent?: boolean;
  isHomePage?: boolean;
}

const Footer: React.FC<FooterProps> = ({ transparent = false, isHomePage = false }) => {
  const { isDarkMode } = useTheme();
  
  // Create inline styles to override any CSS module styles
  const footerStyle = {
    backgroundColor: isDarkMode ? (isHomePage ? '#1e2736' : '#1a2330') : '#f0f2f5',
    borderTop: isDarkMode 
      ? (isHomePage ? '1px solid #2a3545' : '1px solid rgba(255, 255, 255, 0.1)') 
      : '1px solid rgba(15, 23, 42, 0.1)'
  };
  
  return (
    <footer 
      className={`${transparent ? styles.footerTransparent : styles.footer} ${!isDarkMode ? 'light-mode' : ''}`}
      data-page={isHomePage ? 'home' : ''}
      style={transparent ? {} : footerStyle} // Only apply style if not transparent
    >
      <div className={styles.footerContent}>
        <div className={styles.footerLeft}>
          <span className={styles.logo}>WellFed</span>
          <span className={styles.copyright}>© 2025 WellFed. All rights reserved.</span>
        </div>
        
        <div className={styles.footerRight}>
          <div className={styles.footerLinks}>
            <Link href="/about-us">About</Link>
            <Link href="/contact" className={styles.link}>Contact</Link>
            <Link href="/privacy-and-terms">Privacy & Terms</Link>
          </div>
          
          <div className={styles.socialLinks}>
              <a href="https://www.instagram.com/wellfed_app/" target="_blank" rel="noopener noreferrer"
                 className={styles.socialLink}>
                  <FaInstagram className={styles.socialIcon}/>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 