import React from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import styles from '../styles/Home.module.css';
import TypewriterText from '../common/components/layout/TypewriterText';
import { useTheme } from '../context/ThemeContext';
import { useRouter } from 'next/router';
import InteractiveBackground from '../common/components/animations/InteractiveBackground';
import { useAuth } from '../context/AuthContext';
import { FaUserPlus, FaClipboardList, FaMapMarkerAlt, FaChartLine } from 'react-icons/fa';

const Home: React.FC = () => {
  const { isDarkMode } = useTheme();
  const router = useRouter();
  const { currentUser } = useAuth();

  const handleSignUp = () => {
    router.push('/signup');
  };

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
      <NavBar />
      <div className={styles.hero}>
        <div className={styles.mainContent}>
          <div className={styles.textContent}>
            <h1 className={styles.title}>Donate Food, Save Money.</h1>
            <TypewriterText
              phrases={[
                "Connect with local nonprofits",
                "Make a difference today",
                "Fight hunger together",
                "Help eliminate food waste"
              ]}
              typingSpeed={10}
              deletingSpeed={30}
              delayBeforeDelete={1500}
              delayBeforeRestart={700}
            />
            <div className={styles.description}>
              <ul>
                <li>Find non-profits within walking distance of your business</li>
                <li>Itemize your donations in seconds with our smart tools</li>
                <li>Write off up to 15% of your taxable income through donations</li>
              </ul>
            </div>
          </div>
          <div className={styles.imageContainer}>
            <InteractiveBackground />
          </div>
        </div>
        
        {!currentUser && (
          <div className={styles.centeredButtonContainer}>
            <div className={styles.buttonGroup}>
              <button onClick={handleSignUp} className={styles.mainCTA}>Sign up today!</button>
            </div>
          </div>
        )}
      </div>
      
      {/* New How It Works Section */}
      <section className={styles.howItWorksSection}>
        <div className={styles.howItWorksContainer}>
          <h2 className={styles.howItWorksTitle}>How It Works</h2>
          
          <div className={styles.stepsRow}>
            <div className={styles.stepCard}>
              <div className={styles.stepCircle}>
                <FaUserPlus className={styles.stepIcon} />
              </div>
              <h3 className={styles.stepCardTitle}>Sign Up</h3>
              <p className={styles.stepCardDescription}>
                Create an account as a business or non-profit organization in just a few minutes.
              </p>
            </div>
            
            <div className={styles.stepCard}>
              <div className={styles.stepCircle}>
                <FaClipboardList className={styles.stepIcon} />
              </div>
              <h3 className={styles.stepCardTitle}>Post Donations</h3>
              <p className={styles.stepCardDescription}>
                Businesses can easily list available food items with our smart inventory tools.
              </p>
            </div>
            
            <div className={styles.stepCard}>
              <div className={styles.stepCircle}>
                <FaMapMarkerAlt className={styles.stepIcon} />
              </div>
              <h3 className={styles.stepCardTitle}>Connect</h3>
              <p className={styles.stepCardDescription}>
                Non-profits find and claim donations from nearby businesses on our interactive map.
              </p>
            </div>
            
            <div className={styles.stepCard}>
              <div className={styles.stepCircle}>
                <FaChartLine className={styles.stepIcon} />
              </div>
              <h3 className={styles.stepCardTitle}>Track Impact</h3>
              <p className={styles.stepCardDescription}>
                Get donation receipts and track your tax benefits or community impact over time.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      <Footer isHomePage={true} />
    </div>
  );
};

export default Home;

