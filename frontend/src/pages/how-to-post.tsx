import React from 'react';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import styles from '@/src/styles/HowToPost.module.css';
import { useTheme } from '@/src/context/ThemeContext';

const HowToPost: React.FC = () => {
  const { isDarkMode } = useTheme();

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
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