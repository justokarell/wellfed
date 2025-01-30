package com.wellfed.backend.dtosFromFrontend;

import lombok.Data;

@Data
public class DonationReceiptExternalVerificationDTO {
    private String token;
    private String signature;
    private boolean termsAccepted;
    private String timezone;
} 