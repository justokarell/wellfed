package com.wellfed.backend.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Enum representing Stripe products and their associated price IDs.
 * This provides a type-safe way to reference Stripe products and validate incoming price IDs.
 */
@Getter
@RequiredArgsConstructor
public enum StripeProducts {

    // WellFed Monthly Subscription
    PROD_MONTHLY("price_1R1HsmK92OTURSZUZp0lQKTG"),

    // WellFed Monthly Subscription Test
    TEST_MONTHLY("price_1R1hefK92OTURSZURICuuPuc");

    private final String priceId;

    /**
     * Validates if a given price ID matches any of the defined product price IDs.
     *
     * @param priceId The price ID to validate
     * @return true if the price ID is valid, false otherwise
     */
    public static boolean isValidPriceId(String priceId) {
        if (priceId == null) {
            return false;
        }

        for (StripeProducts product : StripeProducts.values()) {
            if (product.getPriceId().equals(priceId)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Gets a product by its price ID.
     *
     * @param priceId The price ID to look up
     * @return The matching StripeProducts enum, or null if not found
     */
    public static StripeProducts getByPriceId(String priceId) {
        if (priceId == null) {
            return null;
        }

        for (StripeProducts product : StripeProducts.values()) {
            if (product.getPriceId().equals(priceId)) {
                return product;
            }
        }

        return null;
    }
}
