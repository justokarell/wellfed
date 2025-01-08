package com.freefare.backend.controllers;

import com.freefare.backend.dtosFromFrontend.UpdateInventoryRequestDTO;
import com.freefare.backend.entities.InventoryItemEntity;
import com.freefare.backend.projections.InventoryItemsResponseProjection;
import com.freefare.backend.projections.DonationHistoryResponseProjection;
import com.freefare.backend.services.ProfileService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

import java.util.List;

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
    public ResponseEntity<List<DonationHistoryResponseProjection>> getDonationHistory(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        List<DonationHistoryResponseProjection> donationHistory = profileService.getDonationHistoryEntryPoint(firebaseUid);
        return ResponseEntity.ok(donationHistory);
    }
} 