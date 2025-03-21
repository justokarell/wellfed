package com.wellfed.backend.controllers;

import com.wellfed.backend.dtosFromFrontend.DonationRequestDTO;
import com.wellfed.backend.dtosToFrontend.ExemptOrgAutocompleteLookupDTO;
import com.wellfed.backend.security.RequiresSubscription;
import com.wellfed.backend.services.DonationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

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
    @RequiresSubscription
    public ResponseEntity<?> createDonation(@RequestBody DonationRequestDTO donationRequest, Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        donationService.createDonationEntryPoint(donationRequest, firebaseUid);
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