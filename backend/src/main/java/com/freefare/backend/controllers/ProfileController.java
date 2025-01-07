package com.freefare.backend.controllers;

import com.freefare.backend.entities.InventoryItemEntity;
import com.freefare.backend.services.ProfileService;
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
    public ResponseEntity<List<InventoryItemEntity>> getInventoryList(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        List<InventoryItemEntity> inventoryItems = profileService.getInventoryItemsEntryPoint(firebaseUid);
        return ResponseEntity.ok(inventoryItems);
    }
} 