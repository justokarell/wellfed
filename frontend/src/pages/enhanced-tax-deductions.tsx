import React from 'react';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import Link from 'next/link';
import styles from '@/src/styles/EnhancedTaxDeductions.module.css';
import { useTheme } from '@/src/context/ThemeContext';

const EnhancedTaxDeductions: React.FC = () => {
    const { isDarkMode } = useTheme();

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />

            <main className={styles.main}>
                <h1 className={styles.title}>
                    Up to 15% of your taxable income in deductions (non C-Corps)
                </h1>

                <p className={styles.description}>
                    Qualified business taxpayers can deduct the cost to produce the food and half the difference between the cost and full fair market value of the donated food. Click <Link href="https://www.nrdc.org/sites/default/files/food-donation-federal-tax-deduction-guide-201803.pdf" className={styles.link} target="_blank" rel="noopener noreferrer">here</Link> for more information.
                </p>

                <div className={styles.section}>
                    <p className={styles.text}>
                        The <Link href="https://www.govinfo.gov/content/pkg/USCODE-2011-title26/pdf/USCODE-2011-title26-subtitleA-chap1-subchapB-partVI-sec170.pdf" className={styles.link} target="_blank" rel="noopener noreferrer">Internal Revenue Code 170(e)(3)</Link> [PDF, 347 KB] of 2011 provides enhanced tax deductions to businesses to encourage donations of fit and wholesome food to qualified nonprofit organizations serving the poor and needy. In December 2015, the U.S. Congress passed the Protecting Americans from Tax Hikes (<Link href="https://www.irs.gov/newsroom/path-act-tax-related-provisions" className={styles.link} target="_blank" rel="noopener noreferrer">PATH</Link>) Act, making permanent and extending the enhanced tax deductions to all businesses, including C-corporations, S-corporations, limited liability corporations (LLCs), partnerships, and sole proprietorships.
                    </p>
                </div>

                <div className={styles.section}>
                    <h2 className={styles.subtitle}>Technical Tax Correction for S Corporations</h2>
                    <p className={styles.text}>
                        Prior to December of 2007, S corporations with limited shareholder basis faced a <Link href="https://www.foodtodonate.com/_files/ugd/a9c011_c82512cad05748948961131b29b598d1.pdf" className={styles.link} target="_blank" rel="noopener noreferrer">dilemma</Link> regarding their ability to take the enhanced tax deduction for donating food inventory. FDC submitted a technical correction to the House Committee on Ways and Means in 2007 which was integrated into The Tax Technical Corrections Act of 2007 [<Link href="https://www.foodtodonate.com/_files/ugd/a9c011_22e277d4d4204ef284106d2fc688e19a.pdf" className={styles.link} target="_blank" rel="noopener noreferrer">HR 4839 and Public Law 110-172</Link>]. This made a technical correction to the provision relating to contributions of appreciated property by an S corporation.
                    </p>
                    <p className={styles.text}>
                        The technical correction provides that the present-law basis limitation on the deduction of S corporation items does not apply to a contribution of appreciated property to the extent the shareholder's pro rata share of the contribution exceeds the shareholder's pro rata share of the adjusted basis of the property. <strong>This means that S corporation shareholders can take the enhanced deduction regardless of their basis in the corporation.</strong>
                    </p>
                </div>

                <div className={styles.section}>
                    <h2 className={styles.subtitle}>Entering Donations in Quickbooks</h2>
                    <p className={styles.text}>
                        We're working on more concise instructions, but for now, follow <Link href="https://quickbooks.intuit.com/learn-support/en-us/help-article/charitable-donations-deductions/set-record-kind-donations/L5trLlxwF_US_en_US" className={styles.link} target="_blank" rel="noopener noreferrer">this link</Link>.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default EnhancedTaxDeductions; 