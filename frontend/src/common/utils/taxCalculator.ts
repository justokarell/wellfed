// Tax calculation utilities

/**
 * Calculates federal tax based on 2023 tax brackets
 * @param income Taxable income amount
 * @returns Total federal tax amount
 */
export const calculateFederalTax = (income: number): number => {
    // 2023 tax brackets (rate, start, end)
    const taxBrackets = [
        {rate: 0.10, start: 0, end: 11925},
        {rate: 0.12, start: 11926, end: 48475},
        {rate: 0.22, start: 48476, end: 103350},
        {rate: 0.24, start: 103351, end: 197300},
        {rate: 0.32, start: 197301, end: 250525},
        {rate: 0.35, start: 250526, end: 626350},
        {rate: 0.37, start: 626351, end: Infinity},
    ];

    let totalTax = 0;
    let remainingIncome = income;

    for (const {rate, start, end} of taxBrackets) {
        if (remainingIncome > start) {
            const taxableAmount = Math.min(remainingIncome, end) - start;
            const tax = taxableAmount * rate;
            totalTax += tax;

            // Stop if all income has been taxed
            if (remainingIncome < end) {
                break;
            }
        }
    }

    return Math.round(totalTax * 100) / 100;
};

/**
 * Interface for donation percentage matrix row
 */
export interface DonationMatrixRow {
    donationPercentage: number;
    donationAmount: number;
    taxSavings: number;
    netAfterSubscription: number;
}

/**
 * Calculates tax savings matrix for different donation percentages
 * @param taxableIncome Taxable income amount
 * @param annualSubscriptionCost Annual subscription cost
 * @returns Matrix of tax savings at different donation levels (1% to 15%)
 */
export const calculateDonationMatrix = (
    taxableIncome: number,
    annualSubscriptionCost: number
): DonationMatrixRow[] => {
    // Calculate base tax before donations
    const totalFederalTax = calculateFederalTax(taxableIncome);
    const matrix: DonationMatrixRow[] = [];

    // Create matrix for donation percentages 1-15%
    for (let percentage = 1; percentage <= 15; percentage++) {
        const donationAmount = (percentage / 100) * taxableIncome;
        const newTax = calculateFederalTax(taxableIncome - donationAmount);
        const savings = totalFederalTax - newTax;

        matrix.push({
            donationPercentage: percentage,
            donationAmount: Math.round(donationAmount * 100) / 100,
            taxSavings: Math.round(savings * 100) / 100,
            netAfterSubscription: Math.round((savings - annualSubscriptionCost) * 100) / 100
        });
    }

    return matrix;
};

/**
 * Calculates tax savings based on food waste
 * @param taxableIncome Taxable income amount
 * @param avgLbsOfFoodPerWeek Average pounds of food thrown out per week
 * @param avgCostPerLb Average cost per pound of food
 * @param annualSubscriptionCost Annual subscription cost (optional)
 * @returns Tax savings information
 */
export const calculateTaxSavingsFromFoodWaste = (
    taxableIncome: number,
    avgLbsOfFoodPerWeek: number,
    avgCostPerLb: number,
    annualSubscriptionCost?: number
): {
    savings: number;
    netSavings: number;
    deduction: number;
    annualFoodWasteCost: number;
} => {
    // Calculate annual cost of thrown out food
    const annualFoodWasteCost = avgLbsOfFoodPerWeek * avgCostPerLb * 52;

    // Deduction is limited to 15% of taxable income or the actual cost, whichever is lower
    const deduction = Math.min(0.15 * taxableIncome, annualFoodWasteCost);

    // Calculate tax savings
    const savings = calculateFederalTax(taxableIncome) - calculateFederalTax(taxableIncome - deduction);
    const roundedSavings = Math.round(savings * 100) / 100;

    // Calculate net savings after subscription cost
    const netSavings = annualSubscriptionCost
        ? Math.round((roundedSavings - annualSubscriptionCost) * 100) / 100
        : roundedSavings;

    return {
        savings: roundedSavings,
        netSavings,
        deduction: Math.round(deduction * 100) / 100,
        annualFoodWasteCost: Math.round(annualFoodWasteCost * 100) / 100
    };
};

/**
 * Default values used in the tax calculations
 */
export const DEFAULT_TAX_CALCULATOR_VALUES = {
    // From Feeding America's studies in 2023 based on 2.2 billion pounds of food donated
    avgCostPerLb: 1.93,
    // Example monthly subscription cost
    monthlySubscriptionCost: 75
}; 