package com.freefare.backend.dtosFromFrontend;

import lombok.Data;

@Data
public class DonationReceiptExternalVerificationDTO {
    private String token;
    private String signature;
} 