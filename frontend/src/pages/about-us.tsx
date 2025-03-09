import React from 'react';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import styles from '../styles/AboutUs.module.css';
import { useTheme } from '@/src/context/ThemeContext';

const AboutUs: React.FC = () => {
  const { isDarkMode } = useTheme();

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
      <NavBar />
      <div className={styles.content}>
        <h1 className={styles.title}>About Us</h1>
        
        <div className={styles.mainContent}>
          <p className={styles.leadText}>
            Every day in NYC and other cities, people suffering from hunger walk past perfectly good food being thrown away—sometimes just steps from a food pantry that could distribute it. How can we throw away edible food right in front of the hungry? After witnessing this in Hartford, Cleveland, NYC, and beyond, we knew something had to change.
          </p>

          <h2 className={styles.sectionHeading}>Our Beginning</h2>
          <p className={styles.paragraph}>
            WellFed started with a simple idea: <strong>connecting surplus food with those who need it most.</strong> What began as a personal tool to track free food events has grown into a mission to transform food donations.
          </p>

          <h2 className={styles.sectionHeading}>The Breaking Point</h2>
          <p className={styles.paragraph}>
            During the pandemic, we saw just how broken the system was. Businesses had excess food, charities struggled to meet demand, and people lacked access to critical information. In some cases, bars were selling bread and vegetables or giving away random food items to regulars while nearby pantries remained empty. The problem wasn't just food waste—it was a lack of connection between those who had food and those who needed it.
          </p>

          <h2 className={styles.sectionHeading}>Our Solution</h2>
          <p className={styles.paragraph}>
            Then we learned that businesses could receive a <strong>federally enhanced tax incentive for donating food</strong>, yet few knew about this incentive. That discovery became the missing piece of our mission. Today, WellFed is a platform that:
          </p>

          <ul className={styles.missionList}>
            <li>Helps nonprofits source food donations from businesses.</li>
            <li>Provides a map of local nonprofits for easier food donation.</li>
            <li>Streamlines donation paperwork to maximize savings for businesses.</li>
            <li>Provides a communication network for local food donations.</li>
          </ul>

          <h2 className={styles.sectionHeading}>Looking Forward</h2>
          <p className={styles.paragraph}>
            By bridging these gaps, we're building a more efficient, sustainable way to fight food insecurity. We're excited to build this future and grateful to have you with us!
          </p>
        </div>

          <div className={styles.attribution}>
              This application uses Apache PDFBox for PDF generation. Apache PDFBox is licensed under the Apache
              License, Version 2.0.
          </div>
      </div>
      <Footer />
    </div>
  );
};

export default AboutUs; 