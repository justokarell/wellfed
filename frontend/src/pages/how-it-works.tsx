import React from 'react';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import Image from 'next/image';
import {useTheme} from '@/src/context/ThemeContext';
import styles from '@/src/styles/HowItWorks.module.css';

const HowItWorks: React.FC = () => {
  const { isDarkMode } = useTheme();

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
      <NavBar />

      <main className={styles.main}>
        <h1 className={styles.mainTitle}>Donate With A Few Clicks</h1>
        <p className={styles.subtitle}>
          Broadcast your donation needs, and let the help come to you. We'll make it easier to donate surplus food and maximize tax deductions.
        </p>

        <div className={styles.steps}>
          {steps.map((step, index) => (
            <div key={index} className={styles.step}>
              <div className={styles.stepContent}>
                <div className={styles.stepHeader}>
                  <div className={styles.stepNumber}>{index + 1}</div>
                  <h2 className={styles.stepTitle}>{step.title}</h2>
                </div>
                {step.description.map((text, i) => (
                  <p key={i} className={styles.stepDescription}>{text}</p>
                ))}
              </div>
              <div className={styles.imageContainer}>
                <Image
                    src={`/images/how_it_works_step_${index + 1}.png?v=2`}
                  alt={`Step ${index + 1} - ${step.title}`}
                  width={600}
                  height={300}
                  className={styles.stepImage}
                />
              </div>
            </div>
          ))}
        </div>

          <h2 className={styles.videoHeader}>How To Donate To Nonprofits</h2>
          <div className={styles.videoContainer}>
              <iframe
                  className={styles.videoEmbed}
                  src="https://www.youtube.com/embed/j3QxiolzFNI?"
                  title="How WellFed Works"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
              ></iframe>
        </div>

      </main>

      <Footer />
    </div>
  );
};

// Step data for cleaner JSX
const steps = [
  {
      title: "Register your organization",
    description: [
        "We'll need the following info about your Organization: Name, Email, and Address. Wellfed will validate your organization later, and reach out with any issues"
    ]
  },
  {
      title: "Instantly find nonprofits near you",
    description: [
        "Go to the Donation Map to find plenty of nonprofits near you"
    ]
  },
  {
      title: "Create your first donation",
    description: [
        "Two easy ways to post a donation: Either select an organization on the map and click 'Post Donation', or click it in the header. Then fill in the details and click submit!"
    ]
  },
  {
      title: "Track the donation status",
    description: [
        "You can see the status of every donation receipt directly on your profile"
    ]
  }
];

export default HowItWorks; 