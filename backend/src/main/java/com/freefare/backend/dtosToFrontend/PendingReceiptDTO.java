package com.freefare.backend.dtosToFrontend;

import lombok.Data;
import java.math.BigDecimal;
import java.time.Instant;

@Data
public class PendingReceiptDTO {
    private String extId;
    private Instant donationDate;
    private String donorName;
    private BigDecimal totalValue;
    private String receiptFormUrl;
    private String receiptToken;
} 