package com.freefare.backend.controllers;

import com.freefare.backend.services.DonationReceiptService;
import com.freefare.backend.dtosFromFrontend.DonationReceiptRequestDTO;
import com.freefare.backend.dtosFromFrontend.DonationReceiptExternalVerificationDTO;
import com.freefare.backend.dtosToFrontend.PaginatedReceiptsDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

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
    public ResponseEntity<?> confirmReceipt(@RequestBody DonationReceiptExternalVerificationDTO request) {
        try {
            donationReceiptService.handleReceiptSubmission(
                request.getToken(), 
                request.getSignature(),
                request.isTermsAccepted(),
                request.getTimezone()
            );
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid token");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to process confirmation");
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<PaginatedReceiptsDTO> getPendingReceipts(
        Authentication authentication,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        String firebaseUid = authentication.getPrincipal().toString();
        return ResponseEntity.ok(donationReceiptService.getPendingReceipts(firebaseUid, page, size));
    }

    @GetMapping("/completed")
    public ResponseEntity<PaginatedReceiptsDTO> getCompletedReceipts(
        Authentication authentication,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        String firebaseUid = authentication.getPrincipal().toString();
        return ResponseEntity.ok(donationReceiptService.getCompletedReceipts(firebaseUid, page, size));
    }
}
