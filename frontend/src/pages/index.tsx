import React from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import styles from '../styles/Home.module.css';
import TypewriterText from '../common/components/layout/TypewriterText';
import { useTheme } from '../context/ThemeContext';
import { useRouter } from 'next/router';
import InteractiveBackground from '../common/components/animations/InteractiveBackground';
import { useAuth } from '../context/AuthContext';
import { 
  FaUserPlus, 
  FaClipboardList, 
  FaMapMarkerAlt, 
  FaChartLine,
  FaUtensils,
  FaHandHoldingHeart,
  FaReceipt,
  FaLeaf,
  FaStore,
  FaUsers
} from 'react-icons/fa';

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
      
      {/* Hero Section */}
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
      
      {/* How It Works Section */}
      <section className={styles.howItWorksSection}>
        <div className={styles.howItWorksContainer}>
          <h2 className={styles.howItWorksTitle}>
            How It Works
          </h2>
          <p className={styles.howItWorksSubtitle}>
            Our platform connects food businesses with local non-profits to reduce waste and fight hunger in your community.
          </p>
          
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
      
      {/* Stats Section */}
      <section className={styles.statsSection}>
        <div className={styles.statsContainer}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>1.2M+</div>
            <div className={styles.statLabel}>Meals Donated</div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statNumber}>500+</div>
            <div className={styles.statLabel}>Businesses</div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statNumber}>350+</div>
            <div className={styles.statLabel}>Non-Profits</div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statNumber}>$2.4M</div>
            <div className={styles.statLabel}>Tax Benefits</div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className={styles.featuresSection}>
        <div className={styles.featuresContainer}>
          <h2 className={styles.featuresTitle}>
            Why Choose Our Platform
          </h2>
          <p className={styles.featuresSubtitle}>
            We make food donation simple, efficient, and rewarding for both businesses and non-profits.
          </p>
          
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <div className={styles.featureIconContainer}>
                <FaUtensils className={styles.featureIcon} />
              </div>
              <h3 className={styles.featureTitle}>Smart Inventory</h3>
              <p className={styles.featureDescription}>
                Easily track and manage your food inventory with our intuitive tools designed for busy businesses.
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIconContainer}>
                <FaHandHoldingHeart className={styles.featureIcon} />
              </div>
              <h3 className={styles.featureTitle}>Community Impact</h3>
              <p className={styles.featureDescription}>
                Make a real difference in your local community by connecting directly with those who need it most.
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIconContainer}>
                <FaReceipt className={styles.featureIcon} />
              </div>
              <h3 className={styles.featureTitle}>Tax Benefits</h3>
              <p className={styles.featureDescription}>
                Automatically generate donation receipts and track your tax deductions throughout the year.
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIconContainer}>
                <FaLeaf className={styles.featureIcon} />
              </div>
              <h3 className={styles.featureTitle}>Reduce Waste</h3>
              <p className={styles.featureDescription}>
                Help the environment by reducing food waste and your carbon footprint through efficient donations.
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIconContainer}>
                <FaStore className={styles.featureIcon} />
              </div>
              <h3 className={styles.featureTitle}>Business Reputation</h3>
              <p className={styles.featureDescription}>
                Enhance your brand image and customer loyalty by demonstrating your commitment to social responsibility.
              </p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIconContainer}>
                <FaUsers className={styles.featureIcon} />
              </div>
              <h3 className={styles.featureTitle}>Easy Connections</h3>
              <p className={styles.featureDescription}>
                Our interactive map makes it simple to find and connect with nearby partners for efficient donations.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaContainer}>
          <h2 className={styles.ctaTitle}>Ready to Make a Difference?</h2>
          <p className={styles.ctaDescription}>
            Join our growing community of businesses and non-profits working together to reduce food waste and fight hunger in your local area.
          </p>
          <button onClick={handleSignUp} className={styles.ctaButton}>
            Get Started Today
          </button>
        </div>
      </section>
      
      <Footer isHomePage={true} />
    </div>
  );
};

export default Home;

