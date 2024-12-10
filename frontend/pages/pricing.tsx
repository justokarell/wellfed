import React from 'react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import darkStyles from '../styles/PricingDark.module.css';
import lightStyles from '../styles/PricingLight.module.css';
import { useTheme } from '../context/ThemeContext';

const Pricing: React.FC = () => {
  const { isDarkMode } = useTheme();
  const styles = isDarkMode ? darkStyles : lightStyles;

  return (
    <div className={styles.container}>
      <NavBar />
      
      <main className={styles.main}>
        <div className={styles.counterSection}>
          <h1 className={styles.counter}>15</h1>
          <h2 className={styles.counterSubtitle}>Free Forever Accounts Remaining</h2>
        </div>

        <div className={styles.section}>
          <div className={styles.contentSide}>
            <h2 className={styles.sectionTitle}>We want to solve a problem</h2>
            <p className={styles.explanation}>
              The first 50 users of Freefare will be free forever.<br />
              Yes, you read that correctly.
            </p>
            <p className={styles.explanation}>
              We don't want to charge you for an empty app, or the "potential" to make 
              donations. That just makes it harder for everyone. After, we'll run a large 
              discount, and eventually we'll charge a small monthly subscription fee.
            </p>
            <p className={styles.explanation}>
              For now, enjoy Freefare while it's free!
            </p>
          </div>
          
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Free forever our first 50 users</h3>
            <div className={styles.price}>
              <span className={styles.dollarSign}>$</span>
              <span className={styles.amount}>0</span>
              <span className={styles.period}>/month</span>
            </div>
            <ul className={styles.features}>
              <li>✓ Unlimited posts</li>
              <li>✓ Unlimited requests</li>
              <li>✓ Free forever for first 50 users (Contact us for details)</li>
              <li>✓ Direct support from the founders</li>
            </ul>
            <button className={styles.signupButton}>Sign up</button>
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.contentSide}>
            <h2 className={styles.sectionTitle}>Regular Pricing</h2>
            <p className={styles.explanation}>
              If you're a business, all local nonprofits on our app will get notified when you 
              have something to donate.
            </p>
            <p className={styles.explanation}>
              If you're a nonprofit, you'll get notified whenever there's surplus food nearby.
            </p>
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Any business</h3>
            <div className={styles.price}>
              <span className={styles.dollarSign}>$</span>
              <span className={styles.amount}>40</span>
              <span className={styles.period}>/month</span>
            </div>
            <ul className={styles.features}>
              <li>✓ Unlimited posts</li>
              <li>✓ Unlimited requests</li>
              <li>✓ Direct support from the founders</li>
            </ul>
            <button className={styles.signupButton}>Sign up</button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Pricing; 