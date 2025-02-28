import React, { useState } from 'react';
import NavBar from '../common/components/layout/NavBar';
import Footer from '../common/components/layout/Footer';
import { useTheme } from '../context/ThemeContext';
import styles from '../styles/FAQ.module.css';

const FAQ: React.FC = () => {
    const { isDarkMode } = useTheme();
    const [expandedItems, setExpandedItems] = useState<string[]>([]);

    const toggleItem = (id: string) => {
        setExpandedItems(prev => 
            prev.includes(id) 
                ? prev.filter(item => item !== id)
                : [...prev, id]
        );
    };

    const isExpanded = (id: string) => expandedItems.includes(id);

    return (
        <div className={`${styles.container} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
            <NavBar />
            <main className={styles.main}>
                <div className={styles.content}>
                    <h1 className={styles.title}>Frequently Asked Questions</h1>
                    <br></br>

                    <div className={styles.faqSection}>
                        <div className={styles.category}>
                            <h2 className={styles.categoryTitle}>For Businesses & Donors</h2>
                            
                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section1-q1')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        Is there a minimum donation amount required to qualify for the enhanced tax deduction?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section1-q1') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section1-q1') ? styles.expanded : ''}`}>
                                    <p>
                                        No, there is no specific minimum donation amount required by law to qualify for the enhanced tax deduction for food donations. However, to claim the deduction, your donation must:
                                    </p>
                                    <ul className={styles.bulletList}>
                                        <li>Be made to a qualified 501(c)(3) nonprofit that serves the ill, needy, or infants.</li>
                                        <li>Meet all federal, state, and local food safety standards.</li>
                                        <li>Be properly documented for tax purposes.</li>
                                    </ul>
                                    <p>
                                        The enhanced deduction allows businesses to deduct the lesser of:
                                    </p>
                                    <ol className={styles.numberedList}>
                                        <li>The cost basis of the donated food plus half the difference between the cost basis and fair market value, or</li>
                                        <li>Twice the cost basis of the donated food.</li>
                                    </ol>
                                    <p>
                                        While there is no legal minimum donation, from a practical standpoint, very small donations may not be worth the administrative effort involved in claiming the deduction. Businesses should evaluate whether the tax benefits outweigh the documentation requirements.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section1-q2')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        How do I know whether my business qualifies for the enhanced deduction?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section1-q2') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section1-q2') ? styles.expanded : ''}`}>
                                    <p>
                                        To qualify for the enhanced tax deduction, your business must meet these criteria:
                                    </p>
                                    <ul className={`${styles.bulletList} ${styles.checkList}`}>
                                        <li>
                                            <div className={styles.checkHeader}>
                                                <span className={styles.checkmark}>✔️</span>
                                                <div className={styles.checkContent}>
                                                    Be an eligible business type
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div className={styles.checkHeader}>
                                                <span className={styles.checkmark}>✔️</span>
                                                <div className={styles.checkContent}>
                                                    Donate to a qualifying nonprofit
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div className={styles.checkHeader}>
                                                <span className={styles.checkmark}>✔️</span>
                                                <div className={styles.checkContent}>
                                                    Donate food that meets all legal and safety standards
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div className={styles.checkHeader}>
                                                <span className={styles.checkmark}>✔️</span>
                                                <div className={styles.checkContent}>
                                                    Maintain proper documentation
                                                </div>
                                            </div>
                                        </li>
                                    </ul>
                                    <p>
                                        If your business meets these criteria, you likely qualify for the enhanced tax deduction. For confirmation and tax planning, consult a qualified tax professional.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section1-q3')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        Will my business be liable if someone gets sick from donated food?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section1-q3') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section1-q3') ? styles.expanded : ''}`}>
                                    <p>
                                        No. The Bill Emerson Good Samaritan Food Donation Act protects businesses from civil and criminal liability when donating food in good faith to nonprofit organizations. This means that as long as the food is donated safely and in compliance with health regulations, your business cannot be held responsible if someone later claims harm from consuming it.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section1-q4')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        What is the Good Samaritan Act, and how does it protect food donors?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section1-q4') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section1-q4') ? styles.expanded : ''}`}>
                                    <p>
                                        The Bill Emerson Good Samaritan Food Donation Act, passed in 1996, encourages food donations by:
                                    </p>
                                    <ul className={styles.bulletList}>
                                        <li>
                                            Protecting donors from liability if they donate food in good faith to nonprofit organizations.
                                        </li>
                                        <li>
                                            Covering grocery stores, restaurants, farmers, manufacturers, caterers, and individuals who donate food that meets safety standards.
                                        </li>
                                        <li>
                                            Ensuring protection applies to packaged goods, prepared meals, and fresh produce as long as it's handled properly.
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section1-q5')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        Can I donate food that is past its "sell-by" or "best-by" date?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section1-q5') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section1-q5') ? styles.expanded : ''}`}>
                                    <p>
                                        Yes, in many cases! The "sell-by" and "best-by" dates are not expiration dates—they indicate peak quality, not food safety. Many nonperishable and packaged foods remain safe past these dates. However, all food donations must still meet safety and storage requirements.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section1-q6')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        What if I accidentally donate food that isn't safe to eat?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section1-q6') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section1-q6') ? styles.expanded : ''}`}>
                                    <p>
                                        The Good Samaritan Act does not protect against gross negligence—meaning if a donor knowingly gives spoiled, contaminated, or improperly stored food, they can be held accountable. However, if the donation is made in good faith and food safety guidelines are followed, the law protects donors from liability.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section1-q7')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        How can I be sure my donations meet food safety standards?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section1-q7') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section1-q7') ? styles.expanded : ''}`}>
                                    <p>
                                        Follow these simple best practices:
                                    </p>
                                    <ul className={`${styles.bulletList} ${styles.checkList}`}>
                                        <li>
                                            <div className={styles.checkHeader}>
                                                <span className={styles.checkmark}>✔️</span>
                                                <div className={styles.checkContent}>
                                                    Keep perishable foods refrigerated or frozen until pickup.
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div className={styles.checkHeader}>
                                                <span className={styles.checkmark}>✔️</span>
                                                <div className={styles.checkContent}>
                                                    Ensure all food is properly labeled and packaged.
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div className={styles.checkHeader}>
                                                <span className={styles.checkmark}>✔️</span>
                                                <div className={styles.checkContent}>
                                                    Avoid donating food that has been previously served to the public or left at room temperature for extended periods.
                                                </div>
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section1-q8')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        Do I need special permits to donate food?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section1-q8') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section1-q8') ? styles.expanded : ''}`}>
                                    <p>
                                        No! Most businesses do not need any special permits to donate food, as long as they follow state and local food safety guidelines. If you're unsure, check with your local health department.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles.faqSection}>
                        <div className={styles.category}>
                            <h2 className={styles.categoryTitle}>For Nonprofits & Food Assistance Organizations</h2>
                            
                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section2-q1')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        What happens if my organization receives food that we can't safely distribute?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section2-q1') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section2-q1') ? styles.expanded : ''}`}>
                                    <p>
                                        Organizations should always inspect donations and discard any food that appears unsafe. The Good Samaritan Act protects nonprofits from liability as long as they follow reasonable food safety practices.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section2-q2')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        Can we receive prepared meals from restaurants or catering companies?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section2-q2') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section2-q2') ? styles.expanded : ''}`}>
                                    <p>
                                        Yes! Many restaurants and caterers donate surplus meals through WellFed. The key is ensuring the food has been stored properly and transported under safe temperature conditions.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.faqItem} 
                                 onClick={() => toggleItem('section2-q3')} 
                                 role="button"
                                 tabIndex={0}
                            >
                                <div className={styles.questionRow}>
                                    <h3 className={styles.question}>
                                        What if someone gets sick after eating food from our pantry?
                                    </h3>
                                    <span className={`${styles.arrow} ${isExpanded('section2-q3') ? styles.expanded : ''}`}>
                                        ›
                                    </span>
                                </div>
                                <div className={`${styles.answer} ${isExpanded('section2-q3') ? styles.expanded : ''}`}>
                                    <p>
                                        As long as your organization follows food safety best practices, you are protected under the Good Samaritan Act. This means that your nonprofit cannot be held liable for illness or injury resulting from donated food, unless there is evidence of intentional misconduct or extreme negligence.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles.category}>
                        <h2 className={styles.categoryTitle}>For Individuals Seeking Food Assistance</h2>
                        
                        <div className={styles.faqItem} 
                             onClick={() => toggleItem('section3-q1')} 
                             role="button"
                             tabIndex={0}
                        >
                            <div className={styles.questionRow}>
                                <h3 className={styles.question}>
                                    How can I trust that the food donations I receive are safe?
                                </h3>
                                <span className={`${styles.arrow} ${isExpanded('section3-q1') ? styles.expanded : ''}`}>
                                    ›
                                </span>
                            </div>
                            <div className={`${styles.answer} ${isExpanded('section3-q1') ? styles.expanded : ''}`}>
                                <p>
                                    Food banks and pantries follow strict food handling and safety regulations. They inspect donations and ensure that perishable items are stored at proper temperatures. If you ever have concerns, ask staff about their food safety procedures.
                                </p>
                            </div>
                        </div>

                        <div className={styles.faqItem} 
                             onClick={() => toggleItem('section3-q2')} 
                             role="button"
                             tabIndex={0}
                        >
                            <div className={styles.questionRow}>
                                <h3 className={styles.question}>
                                    Can I take food home from a community meal site?
                                </h3>
                                <span className={`${styles.arrow} ${isExpanded('section3-q2') ? styles.expanded : ''}`}>
                                    ›
                                </span>
                            </div>
                            <div className={`${styles.answer} ${isExpanded('section3-q2') ? styles.expanded : ''}`}>
                                <p>
                                    Policies vary by organization, but many meal sites do not allow take-home food due to food safety concerns. Check with the staff on their guidelines for leftovers.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className={styles.category}>
                        <h2 className={styles.categoryTitle}>Addressing Common Concerns About Food Donations</h2>
                        
                        <div className={styles.faqItem} 
                             onClick={() => toggleItem('section4-q1')} 
                             role="button"
                             tabIndex={0}
                        >
                            <div className={styles.questionRow}>
                                <h3 className={styles.question}>
                                    I want to donate, but I worry about legal issues. How do I protect my business?
                                </h3>
                                <span className={`${styles.arrow} ${isExpanded('section4-q1') ? styles.expanded : ''}`}>
                                    ›
                                </span>
                            </div>
                            <div className={`${styles.answer} ${isExpanded('section4-q1') ? styles.expanded : ''}`}>
                                <p>
                                    The Good Samaritan Act ensures that food donors are legally protected as long as donations are made in good faith and meet basic food safety standards. Additionally, WellFed helps facilitate donations in a way that keeps you compliant with regulations.
                                </p>
                            </div>
                        </div>

                        <div className={styles.faqItem} 
                             onClick={() => toggleItem('section4-q2')} 
                             role="button"
                             tabIndex={0}
                        >
                            <div className={styles.questionRow}>
                                <h3 className={styles.question}>
                                    I've heard that food donations require extra effort and paperwork. Is that true?
                                </h3>
                                <span className={`${styles.arrow} ${isExpanded('section4-q2') ? styles.expanded : ''}`}>
                                    ›
                                </span>
                            </div>
                            <div className={`${styles.answer} ${isExpanded('section4-q2') ? styles.expanded : ''}`}>
                                <p>
                                    Not at all! WellFed streamlines the process by matching donors with recipients and handling the logistics. Plus, we help businesses track and document their donations for tax deduction purposes.
                                </p>
                            </div>
                        </div>

                        <div className={styles.faqItem} 
                             onClick={() => toggleItem('section4-q3')} 
                             role="button"
                             tabIndex={0}
                        >
                            <div className={styles.questionRow}>
                                <h3 className={styles.question}>
                                    Won't it cost more to donate food than to just throw it away?
                                </h3>
                                <span className={`${styles.arrow} ${isExpanded('section4-q3') ? styles.expanded : ''}`}>
                                    ›
                                </span>
                            </div>
                            <div className={`${styles.answer} ${isExpanded('section4-q3') ? styles.expanded : ''}`}>
                                <p>
                                    No! In fact, donating food can save your business money through:
                                </p>
                                <ul className={`${styles.bulletList} ${styles.checkList}`}>
                                    <li>
                                        <div className={styles.checkHeader}>
                                            <span className={styles.checkmark}>✔️</span>
                                            <div className={styles.checkContent}>
                                                Reduced disposal costs (less food waste = lower waste management fees).
                                            </div>
                                        </div>
                                    </li>
                                    <li>
                                        <div className={styles.checkHeader}>
                                            <span className={styles.checkmark}>✔️</span>
                                            <div className={styles.checkContent}>
                                                Tax deductions that offset operational expenses.
                                            </div>
                                        </div>
                                    </li>
                                    <li>
                                        <div className={styles.checkHeader}>
                                            <span className={styles.checkmark}>✔️</span>
                                            <div className={styles.checkContent}>
                                                Strengthened community goodwill, which can enhance your brand reputation and attract more customers.
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className={styles.faqItem} 
                             onClick={() => toggleItem('section4-q4')} 
                             role="button"
                             tabIndex={0}
                        >
                            <div className={styles.questionRow}>
                                <h3 className={styles.question}>
                                    I run a small business. Do I really have enough food to donate?
                                </h3>
                                <span className={`${styles.arrow} ${isExpanded('section4-q4') ? styles.expanded : ''}`}>
                                    ›
                                </span>
                            </div>
                            <div className={`${styles.answer} ${isExpanded('section4-q4') ? styles.expanded : ''}`}>
                                <p>
                                    Absolutely! Even small donations make a big impact. Many nonprofits welcome small-batch, recurring donations, and WellFed can help connect your business with local organizations that fit your donation size.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default FAQ; 