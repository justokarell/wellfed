package com.wellfed.backend.controllers;

import com.wellfed.backend.exceptions.CustomIllegalArgumentException;
import com.wellfed.backend.security.RequiresSubscription;
import com.wellfed.backend.services.DonationReceiptService;
import com.wellfed.backend.dtosFromFrontend.DonationReceiptRequestDTO;
import com.wellfed.backend.dtosFromFrontend.DonationReceiptExternalVerificationDTO;
import com.wellfed.backend.dtosToFrontend.PaginatedReceiptsDTO;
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
    @RequiresSubscription
    public ResponseEntity<Void> generateBulkReceiptWebform(Authentication authentication, @RequestBody DonationReceiptRequestDTO request) {
        String firebaseUid = authentication.getPrincipal().toString();
        donationReceiptService.generateAndSendBulkReceiptsEntryPoint(firebaseUid, request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/bulk-delete")
    @RequiresSubscription
    public ResponseEntity<Void> bulkDeleteReceipts(Authentication authentication, @RequestBody DonationReceiptRequestDTO request) {
        String firebaseUid = authentication.getPrincipal().toString();
        donationReceiptService.bulkDeleteReceiptsEntryPoint(firebaseUid, request);
        return ResponseEntity.ok().build();
    }


    @PostMapping("/ext-confirm")
    public ResponseEntity<?> confirmReceipt(@RequestBody DonationReceiptExternalVerificationDTO request) {
        try {
            donationReceiptService.handleReceiptSubmissionEntryPoint(
                    request.getToken(),
                    request.getSignature(),
                    request.isTermsAccepted(),
                    request.getTimezone()
            );
            return ResponseEntity.ok().build();
        } catch (CustomIllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to process confirmation");
        }
    }

    @PostMapping("/self-verify")
    @RequiresSubscription
    public ResponseEntity<Void> manuallyVerifyReceipts(Authentication authentication, @RequestBody DonationReceiptRequestDTO request) {
        String firebaseUid = authentication.getPrincipal().toString();
        donationReceiptService.generateAndConfirmBulkReceiptsManuallyEntryPoint(firebaseUid, request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/pending")
    public ResponseEntity<PaginatedReceiptsDTO> getPendingReceipts(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        String firebaseUid = authentication.getPrincipal().toString();
        return ResponseEntity.ok(donationReceiptService.getPendingReceiptsEntryPoint(firebaseUid, page, size));
    }

    @GetMapping("/completed")
    public ResponseEntity<PaginatedReceiptsDTO> getCompletedReceipts(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        String firebaseUid = authentication.getPrincipal().toString();
        return ResponseEntity.ok(donationReceiptService.getCompletedReceiptsEntryPoint(firebaseUid, page, size));
    }
}
