import React from 'react';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import styles from '../styles/CommunityFridgeDiscount.module.css';
import { useTheme } from '@/src/context/ThemeContext';

const CommunityFridgeDiscount: React.FC = () => {
  const { isDarkMode } = useTheme();

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
      <NavBar />

      <main className={styles.main}>
        <h1 className={styles.title}>Community Fridge Discounts</h1>

        <div className={styles.introSection}>
          <h2 className={styles.question}>Are you a community fridge?</h2>
          <p className={styles.subtitle}>
            Even if you're not a registered nonprofit yet, we still want to help you out.
          </p>
          <p className={styles.description}>
            Reach out via the contact form using the subject line "Community Fridge Discounts" explaining your situation.
          </p>
        </div>

        <div className={styles.cardsContainer}>
          {/* Left Card */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Unincorporated Community Fridges</h2>
            <p className={styles.cardText}>
              If you're a new community fridge that's been around for less than a year, and haven't registered as a non-profit yet, fill out the contact form and include "New Community Fridge" in the subject, along with a link to your fridge's website or social media accounts, and we'll give you access to Freefare for a whole year for free.
            </p>
            <button className={styles.button}>Contact</button>
          </div>

          {/* Right Card */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Non-profit Community Fridges</h2>
            <p className={styles.cardText}>
              If you're one of the first 50 users, it's already free.
            </p>
            <p className={styles.cardText}>
              If not, just contact us asking about community fridge discounts by filling out the contact form and including "Community Fridge Discounts" in the subject.
            </p>
            <button className={styles.button}>Sign Up</button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CommunityFridgeDiscount; 