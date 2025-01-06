package com.freefare.backend.controllers;

import com.freefare.backend.services.DonateService;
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
    private DonateService donateService;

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
} 