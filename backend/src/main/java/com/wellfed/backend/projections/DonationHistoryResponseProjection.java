package com.wellfed.backend.projections;

import com.wellfed.backend.enums.DonationVerificationStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public interface DonationHistoryResponseProjection {
    String getExtId();

    String getEin();

    Instant getDonationDate();

    String getExemptOrgName();

    BigDecimal getTotalValue();

    List<DonationItemsResponseProjection> getDonationItems();

    DonationVerificationStatus getVerificationStatus();

    String getSignedReceiptUrl();
} 