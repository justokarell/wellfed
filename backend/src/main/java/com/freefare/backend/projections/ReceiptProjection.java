package com.freefare.backend.projections;

import java.math.BigDecimal;
import java.time.Instant;

public interface ReceiptProjection {
    String getExtId();
    Instant getDonationDate();
    String getDonorName();
    BigDecimal getTotalValue();
    String getReceiptUrl();
    String getReceiptToken();
} 