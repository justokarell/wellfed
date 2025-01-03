import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '@/src/styles/Footer.module.css';
import { useTheme } from '@/src/context/ThemeContext';

interface FooterProps {
  transparent?: boolean;
  isHomePage?: boolean;
}

const Footer: React.FC<FooterProps> = ({ transparent = false, isHomePage = false }) => {
  const { isDarkMode } = useTheme();
  
  return (
    <footer 
      className={`${transparent ? styles.footerTransparent : styles.footer} ${!isDarkMode ? 'light-mode' : ''}`}
      data-page={isHomePage ? 'home' : ''}
    >
      <div className={styles.footerContent}>
        <div className={styles.footerLeft}>
          <span className={styles.logo}>FreeFare</span>
          <span className={styles.copyright}>© 2024 FreeFare. All rights reserved.</span>
        </div>
        
        <div className={styles.footerRight}>
          <div className={styles.footerLinks}>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
          
          <div className={styles.socialLinks}>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <Image src="/images/x.png" alt="X (Twitter)" width={20} height={20} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <Image src="/images/instagram.png" alt="Instagram" width={20} height={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 