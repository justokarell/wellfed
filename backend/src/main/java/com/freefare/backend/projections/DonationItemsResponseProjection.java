package com.freefare.backend.projections;

import java.math.BigDecimal;

public interface DonationItemsResponseProjection {
    String getItemName();
    Integer getQuantity();
    BigDecimal getUnitCostAtDonation();
} 