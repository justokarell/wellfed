package com.wellfed.backend.controllers;

import com.wellfed.backend.dtosToFrontend.ExemptOrgFrontEndResponseDTO;
import com.wellfed.backend.security.RequiresSubscription;
import com.wellfed.backend.services.ClosestPointsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/donation-locations")
@CrossOrigin(
    origins = "${frontend.url}",
    allowedHeaders = {"Accept-Encoding", "Content-Type"},
    exposedHeaders = {"Content-Encoding"}
)
public class ClosestPointsController {

    @Autowired
    private ClosestPointsService closestPointsService;

    @GetMapping("/nearby")
    @RequiresSubscription
    public ResponseEntity<ExemptOrgFrontEndResponseDTO> getNearbyLocations(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        ExemptOrgFrontEndResponseDTO locations = closestPointsService.findNearbyLocationsEntryPoint(firebaseUid);
        return ResponseEntity.ok(locations);
    }

    @GetMapping("/bounds")
    @RequiresSubscription
    public ResponseEntity<ExemptOrgFrontEndResponseDTO> getLocationsInBounds(
            @RequestParam double north,
            @RequestParam double south,
            @RequestParam double east,
            @RequestParam double west) {
        ExemptOrgFrontEndResponseDTO locations = closestPointsService.findLocationsInBoundsEntryPoint(north, south, east, west);
        return ResponseEntity.ok(locations);
    }
}
