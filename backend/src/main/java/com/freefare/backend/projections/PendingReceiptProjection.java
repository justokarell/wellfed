package com.freefare.backend.projections;

import java.math.BigDecimal;
import java.time.Instant;

public interface PendingReceiptProjection {
    String getExtId();
    Instant getDonationDate();
    String getDonorName();
    BigDecimal getTotalValue();
    String getReceiptFormUrl();
    String getReceiptToken();
} 