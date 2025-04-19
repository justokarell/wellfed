import React, {useEffect, useState} from 'react';
import {
    calculateDonationMatrix,
    calculateTaxSavingsFromFoodWaste,
    DEFAULT_TAX_CALCULATOR_VALUES
} from '../../utils/taxCalculator';
import styles from './TaxSavingsCalculator.module.css';

interface TaxSavingsCalculatorProps {
    className?: string;
}

type CalculationMethod = 'foodWaste' | 'percentage';

const TaxSavingsCalculatorComponent: React.FC<TaxSavingsCalculatorProps> = ({className}) => {
    const [taxableIncome, setTaxableIncome] = useState(100000);
    const [foodWaste, setFoodWaste] = useState(200);
    const [donationPercentage, setDonationPercentage] = useState(15);
    const [calculationMethod, setCalculationMethod] = useState<CalculationMethod>('foodWaste');
    const [savingsResult, setSavingsResult] = useState({
        savings: 0,
        netSavings: 0,
        deduction: 0,
        annualFoodWasteCost: 0
    });

    // Calculate annual subscription cost
    const annualSubscriptionCost = DEFAULT_TAX_CALCULATOR_VALUES.monthlySubscriptionCost * 12;

    // Calculate tax savings whenever inputs change
    useEffect(() => {
        if (calculationMethod === 'foodWaste') {
            const result = calculateTaxSavingsFromFoodWaste(
                taxableIncome,
                foodWaste,
                DEFAULT_TAX_CALCULATOR_VALUES.avgCostPerLb,
                annualSubscriptionCost
            );
            setSavingsResult(result);
        } else {
            // Calculate based on donation percentage
            const donationAmount = (donationPercentage / 100) * taxableIncome;
            const donationMatrix = calculateDonationMatrix(taxableIncome, annualSubscriptionCost);
            const matrixResult = donationMatrix.find(row => row.donationPercentage === donationPercentage);

            if (matrixResult) {
                setSavingsResult({
                    savings: matrixResult.taxSavings,
                    netSavings: matrixResult.netAfterSubscription,
                    deduction: donationAmount,
                    annualFoodWasteCost: donationAmount
                });
            }
        }
    }, [taxableIncome, foodWaste, donationPercentage, calculationMethod, annualSubscriptionCost]);

    // Format currency
    const formatCurrency = (value: number): string => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(value);
    };

    return (
        <div className={`${styles.calculator} ${className || ''}`}>
            <div className={styles.toggleContainer}>
                <button
                    className={`${styles.toggleButton} ${calculationMethod === 'foodWaste' ? styles.activeToggle : ''}`}
                    onClick={() => setCalculationMethod('foodWaste')}
                >
                    Calculate by Food Waste
                </button>
                <button
                    className={`${styles.toggleButton} ${calculationMethod === 'percentage' ? styles.activeToggle : ''}`}
                    onClick={() => setCalculationMethod('percentage')}
                >
                    Calculate by Donation %
                </button>
            </div>

            <div className={styles.sliders}>
                <div className={styles.sliderContainer}>
                    <label htmlFor="income-slider" className={styles.sliderLabel}>
                        Annual Taxable Income: {formatCurrency(taxableIncome)}
                    </label>
                    <input
                        id="income-slider"
                        type="range"
                        min="25000"
                        max="1000000"
                        step="1000"
                        value={taxableIncome}
                        onChange={(e) => setTaxableIncome(Number(e.target.value))}
                        className={styles.slider}
                    />
                    <div className={styles.sliderMarks}>
                        <span>$25k</span>
                        <span>$500k</span>
                        <span>$1M</span>
                    </div>
                </div>

                {calculationMethod === 'foodWaste' ? (
                    <div className={styles.sliderContainer}>
                        <label htmlFor="food-waste-slider" className={styles.sliderLabel}>
                            Food Waste (lbs/week): {foodWaste} lbs
                        </label>
                        <input
                            id="food-waste-slider"
                            type="range"
                            min="50"
                            max="1000"
                            step="10"
                            value={foodWaste}
                            onChange={(e) => setFoodWaste(Number(e.target.value))}
                            className={styles.slider}
                        />
                        <div className={styles.sliderMarks}>
                            <span>50 lbs</span>
                            <span>500 lbs</span>
                            <span>1000 lbs</span>
                        </div>
                    </div>
                ) : (
                    <div className={styles.sliderContainer}>
                        <label htmlFor="donation-percentage-slider" className={styles.sliderLabel}>
                            Donation Percentage: {donationPercentage}%
                        </label>
                        <input
                            id="donation-percentage-slider"
                            type="range"
                            min="1"
                            max="15"
                            step="1"
                            value={donationPercentage}
                            onChange={(e) => setDonationPercentage(Number(e.target.value))}
                            className={styles.slider}
                        />
                        <div className={styles.sliderMarks}>
                            <span>1%</span>
                            <span>7.5%</span>
                            <span>15%</span>
                        </div>
                    </div>
                )}
            </div>

            <div className={`${styles.results} ${calculationMethod === 'percentage' ? styles.percentageResults : ''}`}>
                {calculationMethod === 'foodWaste' && (
                    <div className={styles.resultCard}>
                        <div className={styles.resultHeader}>Annual Food Waste Value</div>
                        <div className={styles.resultValue}>
                            {formatCurrency(savingsResult.annualFoodWasteCost)}
                        </div>
                        <div className={styles.resultDetail}>
                            Based on ${DEFAULT_TAX_CALCULATOR_VALUES.avgCostPerLb.toFixed(2)}/lb per 2023 findings from
                            Feeding America
                        </div>
                    </div>
                )}

                <div className={styles.resultCard}>
                    <div className={styles.resultHeader}>Potential Tax Deduction</div>
                    <div className={styles.resultValue}>
                        {formatCurrency(savingsResult.deduction)}
                    </div>
                    <div className={styles.resultDetail}>
                        {calculationMethod === 'percentage'
                            ? `${donationPercentage}% of your income`
                            : 'Limited to 15% of income'}
                    </div>
                </div>

                <div className={styles.resultCard}>
                    <div className={styles.resultHeader}>Annual Tax Savings</div>
                    <div className={styles.resultValue}>
                        {formatCurrency(savingsResult.savings)}
                    </div>
                    <div className={styles.resultDetail}>
                        Before subscription cost
                    </div>
                </div>

                <div className={`${styles.resultCard} ${styles.highlightedCard}`}>
                    <div className={styles.resultHeader}>Net Savings</div>
                    <div className={styles.resultValue}>
                        {formatCurrency(savingsResult.netSavings)}
                    </div>
                    <div className={styles.resultDetail}>
                        After ${DEFAULT_TAX_CALCULATOR_VALUES.monthlySubscriptionCost}/mo subscription
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaxSavingsCalculatorComponent;