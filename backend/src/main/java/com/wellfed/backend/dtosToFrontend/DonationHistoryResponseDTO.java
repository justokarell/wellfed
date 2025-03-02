package com.wellfed.backend.dtosToFrontend;

import com.wellfed.backend.enums.DonationVerificationStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
public class DonationHistoryResponseDTO {
    private String extId;
    private String ein;
    private Instant donationDate;
    private String exemptOrgName;
    private BigDecimal totalValue;
    private List<DonationItemResponseDTO> donationItems;
    private DonationVerificationStatus verificationStatus;
    private String signedReceiptUrl;
} 