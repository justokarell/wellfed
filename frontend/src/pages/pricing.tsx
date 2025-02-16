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
        <h1 className={styles.mainTitle}>Referral Program</h1>
        
        <div className={styles.threeColumnSection}>
          {/* Nonprofit Side */}
          <section className={styles.column}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.sectionTitle}>For Nonprofits</h2>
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
                    {/* <li>Sign up</li> */}
                    <li>Initially sign up at the regular rate of $100/mo</li>
                    <li>Then send an email to <strong>justo@wellfed.io</strong> with the subject line <strong>"Non-profit Referral"</strong></li>
                    <li>We'll send you a unique link to share with a for-profit business</li>
                    <li>For every business that subscribes, you get <strong>one month free</strong> and they get a discounted rate of <strong>$75/month for life!</strong></li>
                  </ul> */
                </div>
              </div>
            </div>
          </section>

          {/* For-profit Side */}
          <section className={styles.column}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.sectionTitle}>For Businesses</h2>
                <p className={styles.subtitle}>
                  Maximize savings and impact
                </p>
              </div>

              <div className={styles.cardContent}>
                <div className={styles.price}>
                  <span className={styles.dollarSign}>$</span>
                  <span className={styles.amount}>75</span>
                  <span className={styles.period}>/month*</span>
                </div>

                <div className={styles.highlight}>
                  <p>Sign up one non-profit, lock in $75/month forever!</p>
                </div>

                <Link href="/signup" className={styles.ctaButton}>
                  Start Saving
                </Link>

                <div className={styles.steps}>
                  <h3 className={styles.processTitle}>How It Works:</h3>
                  <ul className={styles.processList}>
                    <li>Initially sign up at the regular rate of $100/mo</li>
                    <li>Then send an email to <strong>justo@wellfed.io</strong> with the subject line <strong>"For-profit Referral"</strong></li>
                    <li>We'll send you a unique link to share with a non-profit business</li>
                    <li>If they sign up, you get a discounted rate of <strong>$75/mo for life</strong> and they get <strong>one month free!</strong></li>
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