package com.freefare.backend.controllers;

import com.freefare.backend.services.DonationReceiptService;
import com.freefare.backend.dtosFromFrontend.DonationReceiptRequestDTO;
import com.freefare.backend.dtosFromFrontend.DonationReceiptExternalVerificationDTO;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.Authenticator;

@RestController
@RequestMapping("/api/donation-receipts")
public class DonationReceiptController {

    private final DonationReceiptService donationReceiptService;

    public DonationReceiptController(DonationReceiptService donationReceiptService) {
        this.donationReceiptService = donationReceiptService;
    }

    @PostMapping("/bulk-validate")
    public ResponseEntity<Void> generateBulkReceiptWebforms(Authentication authentication, @RequestBody DonationReceiptRequestDTO request) {
        String firebaseUid = authentication.getPrincipal().toString();
        donationReceiptService.generateAndSendBulkReceipts(firebaseUid, request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/ext-confirm")
    public ResponseEntity<Void> confirmReceipt(@RequestBody DonationReceiptExternalVerificationDTO request) {
//        donationReceiptService.handleReceiptSubmission(request.getToken(), request.getSignature());
        return ResponseEntity.ok().build();
    }
} 