package com.wellfed.backend.controllers;

import com.wellfed.backend.dtosFromFrontend.NonProfitProfileOverviewUpdateDTO;
import com.wellfed.backend.dtosFromFrontend.UpdateInventoryRequestDTO;
import com.wellfed.backend.dtosToFrontend.NonProfitProfileOverviewResponseDTO;
import com.wellfed.backend.projections.InventoryItemsResponseProjection;
import com.wellfed.backend.security.RequiresSubscription;
import com.wellfed.backend.services.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ContentDisposition;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(
        origins = "${frontend.url}",
        allowedHeaders = {"Accept-Encoding", "Content-Type"},
        exposedHeaders = {"Content-Encoding"}
)

public class ProfileController {

    @Autowired
    private ProfileService profileService;

    @GetMapping("/inventory-list")
    @RequiresSubscription
    public ResponseEntity<List<InventoryItemsResponseProjection>> getInventoryList(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        List<InventoryItemsResponseProjection> inventoryItems = profileService.getInventoryItemsEntryPoint(firebaseUid);
        return ResponseEntity.ok(inventoryItems);
    }

    @PostMapping("/update-inventory")
    @RequiresSubscription
    public ResponseEntity<?> updateInventory(
            @RequestBody List<UpdateInventoryRequestDTO> updateRequest,
            Authentication authentication) {

        String firebaseUid = authentication.getPrincipal().toString();
        profileService.updateInventoryEntryPoint(firebaseUid, updateRequest);
        return ResponseEntity.ok().build();

    }

    @GetMapping("/donation-history")
    @RequiresSubscription
    public ResponseEntity<Map<String, Object>> getDonationHistory(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        String firebaseUid = authentication.getPrincipal().toString();
        Map<String, Object> donationHistory = profileService.getDonationHistoryEntryPoint(firebaseUid, page, size);
        return ResponseEntity.ok(donationHistory);
    }

    @GetMapping("/donation-history-download")
    @RequiresSubscription
    public ResponseEntity<byte[]> getAllDonationHistory(
            Authentication authentication,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false, defaultValue = "UTC") String timezone) {
        String firebaseUid = authentication.getPrincipal().toString();
        byte[] zipData = profileService.getAllDonationHistoryExportedEntryPoint(firebaseUid, startDate, endDate, timezone);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDisposition(ContentDisposition.attachment().filename("donation_history.zip").build());

        return new ResponseEntity<>(zipData, headers, HttpStatus.OK);
    }

    @GetMapping("/nonprofit-overview-details")
    @RequiresSubscription
    public ResponseEntity<NonProfitProfileOverviewResponseDTO> getNonprofitCcList(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        NonProfitProfileOverviewResponseDTO nonProfitProfileOverviewResponseDTO = profileService.getNonprofitOverviewPageDetailsEntryPoint(firebaseUid);
        return ResponseEntity.ok(nonProfitProfileOverviewResponseDTO);
    }

    @PostMapping("/update-nonprofit-overview-details")
    @RequiresSubscription
    public ResponseEntity<Void> updateNonprofitCcList(
            @RequestBody NonProfitProfileOverviewUpdateDTO nonProfitProfileOverviewUpdateDTO,
            Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        profileService.updateNonprofitOverviewPageDetailsEntryPoint(firebaseUid, nonProfitProfileOverviewUpdateDTO);
        return ResponseEntity.ok().build();
    }

} 