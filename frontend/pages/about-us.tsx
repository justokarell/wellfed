import React from 'react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import darkStyles from '../styles/AboutUsDark.module.css';
import lightStyles from '../styles/AboutUsLight.module.css';
import { useTheme } from '../context/ThemeContext';

const AboutUs: React.FC = () => {
  const { isDarkMode } = useTheme();
  const styles = isDarkMode ? darkStyles : lightStyles;

  return (
    <div className={styles.container}>
      <NavBar />
      <div className={styles.content}>
        <h1 className={styles.title}>About Us</h1>
        <p className={styles.subtitle}>There's a skinny version and a fat version.</p>
        
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>The skinny</h2>
          <p className={styles.sectionText}>
            Freefare started as a simple idea between two neighbors who saw an opportunity to bridge the gap between excess food and those who need it most. What began as a project to find free food events has evolved into a mission to revolutionize how food donations work in our communities.
          </p>
        </div>

        <div className={styles.section}>
          <h2 className={`${styles.sectionTitle} ${styles.fatTitle}`}>THE FAT</h2>
          <p className={styles.sectionText}>
            We met as neighbors living in downtown Hartford, CT and bonded over our annoyance at all of the food thrown out from office events nearby, to the point we thought it would be fun to make a meme app notifying us when we could come and scavenge it.
          </p>
          <p className={styles.sectionText}>
            When the pandemic hit, we still had our jobs and could afford to buy food, but many others didn't, and couldn't. The catastrophe laid bare, among [many] other things, a real flaw in the way our society addresses food insecurity.
          </p>
          <p className={styles.sectionText}>
            There were people in downtown Hartford begging for food only 500 feet away from a church that was giving it away. While restaurants, farms and groceries were initially left with excess produce, many pantries and soup kitchens found themselves running bare trying to feed the newly jobless and hungry. Folks needed assistance and a lot of the time the tools to help were out there it just wasn't readily apparent where. Our people were literally perishing for lack of knowledge. In addition, we observed that even food-based charities occasionally had to throw away food because it expired before getting to the needy. Their own generosity going to waste. These supply and demand mismatches inspired us to take our little side project more seriously. So we embarked on converting Freefare from a personal convenience tool to an intentional home for educating the hungry on where to be fed.
          </p>
          <p className={styles.sectionText}>
            As relative tech novices, progress was slow but through waves of distraction and procrastination we learned a great deal about charity and food-based giving in the US. Our biggest discovery was that there exists potentially lucrative tax incentives for businesses to donate their food waste, in particular. When we asked around, it was apparent that barely anybody knew about these incentives, but that they would be eager to capitalize on them if they could find willing recipients in a timely manner.
          </p>
          <p className={styles.sectionText}>
            This was the missing piece of the puzzle. Now we could make the project sustainable. Three prongs for tackling the problem of food waste became pronounced. First, giving food assistance non-profits a platform to find donations from the excesses of businesses in the food supply chain. Second, providing the needy with an up-to-date place to find the offerings of food assistance organizations so they can receive that food before it expires. Third, streamlining and maximizing the money saving for businesses in the food supply chain who donate to food assistance organizations. [And taking a small cut to fund the curation and maintenance of the other two parts.]
          </p>
          <p className={styles.sectionText}>
            Finally fitting all these pieces together catalyzed our most recent rebrand and now we're excited to release the first crack at that vision.
          </p>
          <p className={styles.sectionText}>
            We hope to start to address the fundamental misallocation of excess food by providing a focused and curated place to share it. Thank you for coming along with us on this journey!
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AboutUs; 