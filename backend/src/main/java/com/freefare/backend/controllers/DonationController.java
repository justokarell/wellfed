package com.freefare.backend.controllers;

import com.freefare.backend.dtosFromFrontend.DonationRequestDTO;
import com.freefare.backend.dtosToFrontend.ExemptOrgAutocompleteLookupDTO;
import com.freefare.backend.projections.ExemptOrgFrontEndSingleProjection;
import com.freefare.backend.services.DonationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

    @PostMapping("/create-donation")
    public ResponseEntity<?> createDonation(@RequestBody DonationRequestDTO donationRequest) {
        donationService.createDonationEntryPoint(donationRequest);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/inventory-list")
    public ResponseEntity<?> getInventoryList() {
        // TODO: Implement inventory list retrieval
        return ResponseEntity.ok().build();
    }

    @GetMapping("/ein-lookup")
    public ResponseEntity<List<ExemptOrgAutocompleteLookupDTO>> lookupByEin(@RequestParam String ein) {
        return ResponseEntity.ok(donationService.einLookupEntryPoint(ein));
    }

    @GetMapping("/organization-lookup")
    public ResponseEntity<List<ExemptOrgAutocompleteLookupDTO>> lookupByStateAndName(
            @RequestParam String state,
            @RequestParam String name) {
        return ResponseEntity.ok(donationService.stateAndNameLookupEntryPoint(state, name));
    }
} 