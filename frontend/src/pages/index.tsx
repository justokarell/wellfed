import React, {useEffect, useState} from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import styles from '../styles/Home.module.css';
import TypewriterText from '../common/components/layout/TypewriterText';
import {useTheme} from '../context/ThemeContext';
import {useRouter} from 'next/router';
import InteractiveBackground from '../common/components/animations/InteractiveBackground';
import {useAuth} from '../context/AuthContext';
import {
  FaChartLine,
  FaClipboardList,
  FaComments,
  FaHandHoldingHeart,
  FaLayerGroup,
  FaLeaf,
  FaMapMarkerAlt,
  FaReceipt,
  FaStore,
  FaUserPlus,
  FaUsers,
  FaUtensils
} from 'react-icons/fa';
import {MdLocationOn} from 'react-icons/md';
import TaxSavingsCalculatorComponent from '../common/components/tax/TaxSavingsCalculatorComponent';

const Home: React.FC = () => {
  const { isDarkMode } = useTheme();
  const router = useRouter();
  const { currentUser } = useAuth();
  const [navbarHeight, setNavbarHeight] = useState(0);

  useEffect(() => {
    // Get the navbar height after component mounts
    const navbar = document.querySelector('nav');
    if (navbar) {
      setNavbarHeight(navbar.offsetHeight);
    }
  }, []);

  const handleSignUp = () => {
    router.push('/signup');
  };

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
      <NavBar isHomePage={true} />
      
      {/* Tax Benefit Banner with dynamic top margin */}
      <div 
        className={styles.taxBanner} 
        style={{ marginTop: navbarHeight > 0 ? navbarHeight : 0 }}
      >
        <div className={styles.taxBannerContent}>
          <FaLayerGroup className={styles.taxBannerIcon} />
          <p className={styles.taxBannerText}>
            Write off up to <span className={styles.taxHighlight}>15%</span> of your taxable income through food donations
          </p>
        </div>
      </div>
      
      {/* Hero Section - now using the CSS margin-top */}
      <div className={styles.hero}>
        <div className={styles.mainContent}>
          <div className={styles.textContent}>
            <h1 className={styles.developerTitle}>
              Automated Food Donations. <br/>
              <span className={styles.developerHighlight}>Real Tax Benefits.</span>
            </h1>
            <div className={styles.whiteTypewriter}>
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
            </div>
            <div className={styles.description}>
              <ul>
                <li>Find nonprofits just steps away</li>
                <li>Itemize donations in seconds</li>
                <li>Reduce your tax bill and help eliminate food waste</li>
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

      {/* Tax Savings Section */}
      <section className={styles.taxSavingsSection}>
        <div className={styles.taxSavingsSectionBg}></div>
        <div className={styles.taxSavingsContainer}>
          <h2 className={styles.taxSavingsTitle}>
            Tax Savings Estimate
          </h2>
          <p className={styles.taxSavingsSubtitle}>
            Calculate your potential tax savings by donating excess food through our platform.
            Adjust the sliders to see how much you could save based on your business's taxable income and food waste.
          </p>

          <TaxSavingsCalculatorComponent/>

          <div className={styles.taxDisclaimer}>
            <p>
              <strong>Disclaimer:</strong> This tool provides an estimate of potential tax savings from food donations.
              Actual savings may vary. It does not constitute tax or legal advice. Please consult a tax
              professional to understand how deductions apply to your situation.
            </p>
          </div>
        </div>
      </section>
      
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
                Businesses can quickly list available food items with our smart inventory tools.
              </p>
            </div>
            
            <div className={styles.stepCard}>
              <div className={styles.stepCircle}>
                <FaMapMarkerAlt className={styles.stepIcon} />
              </div>
              <h3 className={styles.stepCardTitle}>Connect</h3>
              <p className={styles.stepCardDescription}>
                Businesses and Non-profits can easily find each other to claim donations on our interactive map.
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
      
      {/* Developer-focused section inspired by Basis Theory */}
      <section className={styles.developerSection}>
        <div className={styles.developerContainer}>
          <div className={styles.developerContent}>
            <span className={styles.developerTag}>RESTAURANT-FIRST</span>
            <h2 className={styles.developerTitle}>
              Powerful Tools for <span className={styles.developerHighlight}>Donation Management</span>
            </h2>
            <p className={styles.developerDescription}>
              Our comprehensive platform provides everything you need to manage, track, and report on food donations.
            </p>
            <div className={styles.featureList}>
              <div className={styles.featureItem}>
                <div className={styles.featureIcon}><FaMapMarkerAlt /></div>
                <div className={styles.featureInfo}>
                  <h3>Interactive Donation Map</h3>
                  <p>Find and connect with partners based on location and availability</p>
                </div>
              </div>
              <div className={styles.featureItem}>
                <div className={styles.featureIcon}><FaReceipt /></div>
                <div className={styles.featureInfo}>
                  <h3>Tax Documentation</h3>
                  <p>Generate and store all required documentation for tax reporting</p>
                </div>
              </div>
              <div className={styles.featureItem}>
                <div className={styles.featureIcon}><FaComments /></div>
                <div className={styles.featureInfo}>
                  <h3>
                    Real-Time Chatting
                    <span className={styles.comingSoonBadge}>Coming Soon!</span>
                  </h3>
                  <p>Direct communication between restaurants and nonprofits for seamless coordination</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className={styles.developerDemo}>
            <div className={styles.dashboardCard}>
              <div className={styles.dashboardLayout}>
                <div className={styles.dashboardSidebar}>
                  <div className={styles.sidebarHeader}>
                    <h3 className={styles.sidebarTitle}>WellFed Dashboard</h3>
                  </div>
                  <div className={styles.sidebarMenu}>
                    <div className={styles.sidebarMenuItem + ' ' + styles.active}>Dashboard</div>
                    <div className={styles.sidebarMenuItem}>Donation Map</div>
                    <div className={styles.sidebarMenuItem}>Tax Documents</div>
                    <div className={styles.sidebarMenuItem}>Messages</div>
                    <div className={styles.sidebarMenuItem}>Settings</div>
                  </div>
                </div>
                <div className={styles.dashboardMain}>
                  <div className={styles.dashboardHeader}>
                    <div className={styles.dashboardNav}>
                      <div className={styles.dashboardNavItem}>Donations</div>
                      <div className={styles.dashboardNavItem}>Tax Reports</div>
                      <div className={styles.dashboardNavItem}>Messages</div>
                    </div>
                  </div>
                  <div className={styles.dashboardContent}>
                    <div className={styles.donationSummaryCard}>
                      <h3 className={styles.summaryTitle}>Donation Summary</h3>
                      <div className={styles.summaryStats}>
                        <div className={styles.statItem}>
                          <div className={styles.statValue}>$12,450</div>
                          <div className={styles.statLabel}>Tax Deductions</div>
                        </div>
                        <div className={styles.statItem}>
                          <div className={styles.statValue}>48</div>
                          <div className={styles.statLabel}>Donations</div>
                        </div>
                        <div className={styles.statItem}>
                          <div className={styles.statValue}>12</div>
                          <div className={styles.statLabel}>Partners</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className={styles.partnersSection}>
                      <h3 className={styles.partnersTitle}>Nearby Partners</h3>
                      <div className={styles.partnersMap}>
                        <div className={styles.mapDots}></div>
                        <div className={styles.mapMarkers}>
                          {/* Use React Icons for map markers */}
                          {[
                            { top: '20%', left: '15%' },
                            { top: '30%', left: '35%' },
                            { top: '25%', left: '65%' },
                            { top: '15%', left: '85%' },
                            { top: '45%', left: '25%' },
                            { top: '55%', left: '45%' },
                            { top: '50%', left: '75%' },
                            { top: '70%', left: '15%' },
                            { top: '65%', left: '55%' },
                            { top: '75%', left: '85%' }
                          ].map((position, i) => (
                            <div key={i} style={{ position: 'absolute', top: position.top, left: position.left }}>
                              <MdLocationOn 
                                className={styles.mapMarker} 
                                style={{ animationDelay: `${Math.random() * 2}s` }}
                              />
                              <div 
                                className={styles.mapMarkerPulse} 
                                style={{ 
                                  top: '0', 
                                  left: '50%',
                                  animationDelay: `${Math.random() * 2}s` 
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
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

