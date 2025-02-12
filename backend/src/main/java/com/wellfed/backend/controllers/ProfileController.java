package com.wellfed.backend.controllers;

import com.wellfed.backend.dtosFromFrontend.UpdateInventoryRequestDTO;
import com.wellfed.backend.projections.InventoryItemsResponseProjection;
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
import java.util.Set;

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
    public ResponseEntity<List<InventoryItemsResponseProjection>> getInventoryList(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        List<InventoryItemsResponseProjection> inventoryItems = profileService.getInventoryItemsEntryPoint(firebaseUid);
        return ResponseEntity.ok(inventoryItems);
    }

    @PostMapping("/update-inventory")
    public ResponseEntity<?> updateInventory(
            @RequestBody List<UpdateInventoryRequestDTO> updateRequest,
            Authentication authentication) {

        String firebaseUid = authentication.getPrincipal().toString();
        profileService.updateInventoryEntryPoint(firebaseUid, updateRequest);
        return ResponseEntity.ok().build();

    }

    @GetMapping("/donation-history")
    public ResponseEntity<Map<String, Object>> getDonationHistory(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        String firebaseUid = authentication.getPrincipal().toString();
        Map<String, Object> donationHistory = profileService.getDonationHistoryEntryPoint(firebaseUid, page, size);
        return ResponseEntity.ok(donationHistory);
    }

    @GetMapping("/donation-history-download")
    public ResponseEntity<byte[]> getAllDonationHistory(
            Authentication authentication,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false, defaultValue = "UTC") String timezone) {
        String firebaseUid = authentication.getPrincipal().toString();
        byte[] csvData = profileService.getAllDonationHistoryAsCsvEntryPoint(firebaseUid, startDate, endDate, timezone);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDisposition(ContentDisposition.attachment().filename("donation_history.csv").build());
        
        return new ResponseEntity<>(csvData, headers, HttpStatus.OK);
    }

    @GetMapping("/nonprofit-cc-list")
    public ResponseEntity<Set<String>> getNonprofitCcList(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        Set<String> ccList = profileService.getNonprofitCcListEntryPoint(firebaseUid);
        return ResponseEntity.ok(ccList);
    }

    @PostMapping("/update-nonprofit-cc-list")
    public ResponseEntity<Void> updateNonprofitCcList(
            @RequestBody Set<String> ccEmails,
            Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        profileService.updateNonprofitCcListEntryPoint(firebaseUid, ccEmails);
        return ResponseEntity.ok().build();
    }

} 