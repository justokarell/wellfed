package com.freefare.backend.controllers;

import com.freefare.backend.services.DonationReceiptService;
import com.freefare.backend.dtosFromFrontend.DonationReceiptRequestDTO;
import com.freefare.backend.dtosFromFrontend.DonationReceiptExternalVerificationDTO;
import com.freefare.backend.dtosToFrontend.PendingReceiptDTO;
import com.freefare.backend.dtosToFrontend.PaginatedPendingReceiptsDTO;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.Authenticator;
import java.util.List;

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
        donationReceiptService.generateAndSendBulkReceiptsEntryPoint(firebaseUid, request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/ext-confirm")
    public ResponseEntity<Void> confirmReceipt(@RequestBody DonationReceiptExternalVerificationDTO request) {
//        donationReceiptService.handleReceiptSubmission(request.getToken(), request.getSignature());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/pending")
    public ResponseEntity<PaginatedPendingReceiptsDTO> getPendingReceipts(
        Authentication authentication,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        String firebaseUid = authentication.getPrincipal().toString();
        return ResponseEntity.ok(donationReceiptService.getPendingReceipts(firebaseUid, page, size));
    }
} 