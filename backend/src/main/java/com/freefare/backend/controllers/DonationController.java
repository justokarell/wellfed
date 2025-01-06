package com.freefare.backend.controllers;

import com.freefare.backend.services.DonationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/donate")
@CrossOrigin(
    origins = "${frontend.url}",
    allowedHeaders = {"Accept-Encoding", "Content-Type"},
    exposedHeaders = {"Content-Encoding"}
)
public class DonationController {

    @Autowired
    private DonationService donationService;

    @PostMapping
    public ResponseEntity<?> createDonation() {
        // TODO: Implement donation creation
        return ResponseEntity.ok().build();
    }

    @GetMapping("/inventory-list")
    public ResponseEntity<?> getInventoryList() {
        // TODO: Implement inventory list retrieval
        return ResponseEntity.ok().build();
    }

    @GetMapping("/ein-lookup")
    public ResponseEntity<?> lookupByEin(@RequestParam String ein) {
        return ResponseEntity.ok(donationService.einLookupEntryPoint(ein));
    }

    @GetMapping("/organization-lookup")
    public ResponseEntity<?> lookupByStateAndName(
            @RequestParam String state,
            @RequestParam String name) {
        return ResponseEntity.ok(donationService.stateAndNameLookupEntryPoint(state, name));
    }
} 