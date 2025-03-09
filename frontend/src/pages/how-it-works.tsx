import React from 'react';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import Link from 'next/link';
import Image from 'next/image';
import { useTheme } from '@/src/context/ThemeContext';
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
                {step.link && (
                  <p className={styles.stepDescription}>
                    See the <Link href={step.link.href} className={styles.link}>{step.link.text}</Link> page for details.
                  </p>
                )}
              </div>
              <div className={styles.imageContainer}>
                <Image
                  src={`/images/how_it_works_step_${index + 1}.png`}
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
    title: "Register under your organization",
    description: [
      "We only need your full name, work email, and the name of the organization. We [Freefare] will validate your organization later, and reach out with any issues."
    ]
  },
  {
    title: "Create your profile",
    description: [
      "Make sure to spell your organization's name correctly, and use the right organization type (for-profit / nonprofit)."
    ]
  },
  {
    title: "Create your first post",
    description: [
      "Post any and all donations, or donation needs. Please be sure to be as descriptive as possible."
    ]
  },
  {
    title: "Browse Donations and DonateMapComponent",
    description: [
      "When donating, be sure to request a receipt for any donation you make, in order to help qualify for the enhanced tax deduction offered by the PATH Act."
    ],
    link: {
      text: "Enhanced Tax Deductions",
      href: "/enhanced-tax-deductions"
    }
  },
  {
    title: "Track Donations",
    description: [
      'Add all items donated to your organization to the table in "Donations To You". There you can add and edit donations which other organizations have made to yours.',
      'In "Donations You\'ve Made", you can see the donations which you\'ve made to other organizations. You cannot change these in the app, however we highly recommend contacting the donee organization, or us, if you see any misreporting of donations.'
    ]
  }
];

export default HowItWorks; 