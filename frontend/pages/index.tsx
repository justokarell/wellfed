import React from 'react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import darkStyles from '../styles/homepage.module.css';
import lightStyles from '../styles/LightTheme.module.css';
import TypewriterText from '../components/TypewriterText';
import { useTheme } from '../context/ThemeContext';

const Home: React.FC = () => {
  const { isDarkMode } = useTheme();
  const styles = isDarkMode ? darkStyles : lightStyles;

  return (
    <div className={styles.container}>
      <NavBar />
      <div className={styles.hero}>
        <div className={styles.mainContent}>
          <div className={styles.textContent}>
            <h1 className={styles.title}>Seamlessly</h1>
            <TypewriterText
              phrases={[
                "Get enhanced tax deductions!",
                "Donate to local nonprofits",
                "Find food donations",
                "Solve hunger"
              ]}
              typingSpeed={10}
              deletingSpeed={30}
              delayBeforeDelete={1500}
              delayBeforeRestart={700}
            />
            <p className={styles.description}>
              Donate leftover food, and get rewarded with just a few buttons.<br />
              Or, get notified when local businesses have food you need.
            </p>
          </div>
          <div className={styles.imageContainer}>
            <img src="/images/food-box.png" alt="Food Box" className={styles.heroImage} />
          </div>
        </div>
        <div className={styles.centeredButtonContainer}>
          <div className={styles.buttonGroup}>
            <button className={styles.primaryButton}>Donating?</button>
            <button className={styles.primaryButton}>Need Donations?</button>
            <button className={styles.secondaryButton}>Hungry?</button>
          </div>
        </div>
      </div>

      <div className={styles.findDonationsSection}>
        <div className={styles.findDonationsContent}>
          <h2 className={styles.findDonationsTitle}>Find donations near you</h2>
          <p className={styles.findDonationsDescription}>
            Find businesses and organizations donating food near you
          </p>
          <div className={styles.findDonationsButtons}>
            <button className={styles.primaryButton}>Donations</button>
            <button className={styles.primaryButton}>or ...</button>
          </div>
        </div>
      </div>

      <div className={styles.letThemComeSection}>
        <div className={styles.letThemComeContent}>
          <h2 className={styles.letThemComeTitle}>Let them come to you</h2>
          <div className={styles.letThemComeDescription}>
            <p>Post what you need to our map.</p>
            <p>Become discoverable to local food businesses.</p>
            <p>They'll reach out to you if they have what you need.</p>
          </div>
          <button className={styles.primaryButton}>Create Account</button>
        </div>
      </div>

      <Footer isHomePage={true} />
    </div>
  );
};

export default Home;
