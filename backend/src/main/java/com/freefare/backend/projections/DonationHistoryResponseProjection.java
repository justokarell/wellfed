package com.freefare.backend.projections;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public interface DonationHistoryResponseProjection {
    String getExtId();
    Instant getDonationDate();
    String getExemptOrgName();
    BigDecimal getTotalValue();
    List<DonationItemsResponseProjection> getDonationItems();
} 