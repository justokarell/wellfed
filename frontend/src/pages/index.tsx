import React from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import styles from '../styles/Home.module.css';
import TypewriterText from '../common/components/layout/TypewriterText';
import { useTheme } from '../context/ThemeContext';
import { useRouter } from 'next/router';
import InteractiveBackground from '../common/components/animations/InteractiveBackground';
import { useAuth } from '../context/AuthContext';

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
      <Footer isHomePage={true} />
    </div>
  );
};

export default Home;

