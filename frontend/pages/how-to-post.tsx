import React from 'react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import darkStyles from '../styles/HowToPostDark.module.css';
import lightStyles from '../styles/HowToPostLight.module.css';
import { useTheme } from '../context/ThemeContext';

const HowToPost: React.FC = () => {
  const { isDarkMode } = useTheme();
  const styles = isDarkMode ? darkStyles : lightStyles;

  return (
    <div className={styles.container}>
      <NavBar />
      
      <main className={styles.main}>
        <div className={styles.stepsContainer}>
          {/* Step 1 */}
          <div className={styles.step}>
            <div className={styles.stepNumber}>1.</div>
            <div className={styles.stepContent}>
              <h2 className={styles.stepTitle}>Click '+Post'</h2>
              <p className={styles.stepDescription}>
                In the top right corner when you log in
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className={styles.step}>
            <div className={styles.stepNumber}>2.</div>
            <div className={styles.stepContent}>
              <h2 className={styles.stepTitle}>Fill Details</h2>
              <p className={styles.stepDescription}>
                Be as detailed as possible
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className={styles.step}>
            <div className={styles.stepNumber}>3.</div>
            <div className={styles.stepContent}>
              <h2 className={styles.stepTitle}>Click 'Submit'</h2>
              <p className={styles.stepDescription}>
                Your post will be on the Donation Map. (wait 1 min)
              </p>
            </div>
          </div>
        </div>

        <div className={styles.videoPlaceholder}>
          Video will go here eventually
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default HowToPost; 