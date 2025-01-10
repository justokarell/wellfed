package com.freefare.backend.projections;

import java.math.BigDecimal;

public interface DonationStatsProjection {
    int getTotalDonations();
    int getUniqueOrganizations();
    BigDecimal getTotalValue();
} 