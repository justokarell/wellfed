import React from 'react';
import Link from 'next/link';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import styles from '../styles/Pricing.module.css';
import { useTheme } from '../context/ThemeContext';

const Pricing: React.FC = () => {
  const { isDarkMode } = useTheme();

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
      <NavBar />

      <main className={styles.main}>
        <h1 className={styles.mainTitle}>Pricing</h1>
        
        <div className={styles.threeColumnSection}>
          {/* Referral Program Side */}
          <section className={styles.column}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.sectionTitle}>Referral Program</h2>
                <p className={styles.subtitle}>
                  Grow your impact, earn rewards
                </p>
                <span className={styles.infoIconWrapper}>
                  <span className={styles.infoIcon}>ⓘ</span>
                  <span className={styles.tooltip}>
                    No Limits! The more businesses you refer, the more you save. Refer 12 businesses, and your entire year's subscription is covered!
                  </span>
                </span>
              </div>

              <div className={styles.cardContent}>
                <div className={styles.price}>
                  <span className={styles.dollarSign}>$</span>
                  <span className={styles.amount}>75</span>
                  <span className={styles.period}>/month*</span>
                </div>

                <div className={styles.highlight}>
                  <p>1 free month for every referral—unlimited and forever!</p>
                </div>

                <Link href="/signup" className={styles.ctaButton}>
                  Start Saving
                </Link>

                <div className={styles.steps}>
                  <h3 className={styles.processTitle}>How It Works:</h3>
                  <ul className={styles.processList}>
                    <li>Initially sign up at the regular rate of $100/mo</li>
                    <li>Then send an email to <strong>justo@wellfed.io</strong> with the subject line <strong>"WellFed Referral Program"</strong> and include:
                      <ul className={styles.subList}>
                        <li>Your business name</li>
                        <li>Names of businesses you're referring</li>
                        <li>Their EIN numbers (if they're nonprofits)</li>
                      </ul>
                    </li>
                    <li>We'll send you a unique link to share</li>
                    <li>For every business that subscribes, you both get <strong>one month free!</strong> Refer 12 businesses and get <strong>ONE YEAR FREE!</strong></li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Pricing Card */}
          <section className={styles.column}>
            <div className={styles.card}>
              <span className={styles.tag}>LIMITED TIME OFFER</span>
              <div className={styles.cardHeader}>
                <h2 className={styles.sectionTitle}>Regular Signup</h2>
                <p className={styles.subtitle}>
                  Get started with WellFed
                </p>
              </div>

              <div className={styles.cardContent}>
                <div className={styles.price}>
                  <span className={styles.dollarSign}>$</span>
                  <span className={styles.amount}>100</span>
                  <span className={styles.period}>/month</span>
                </div>
                
                <div className={styles.highlight}>
                  <p>Don't want to refer? Sign up now for $100/mo!</p>
                </div>

                <Link href="/signup" className={styles.ctaButton}>
                  Sign Up Now
                </Link>

                <div className={styles.steps}>
                  {/* Empty steps section to maintain consistent card structure */}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Pricing; 