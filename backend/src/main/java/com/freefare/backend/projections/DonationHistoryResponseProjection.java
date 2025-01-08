package com.freefare.backend.projections;

import java.math.BigDecimal;
import java.time.ZonedDateTime;

public interface DonationHistoryResponseProjection {
    String getExtId();
    ZonedDateTime getDonationDate();
    String getExemptOrgName();
    BigDecimal getTotalValue();
} 