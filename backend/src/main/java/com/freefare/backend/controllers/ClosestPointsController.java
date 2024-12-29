package com.freefare.backend.controllers;

import com.freefare.backend.dtosFrontend.ExemptOrganizationEntityFrontEndDTO;
import com.freefare.backend.services.ClosestPointsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/donation-locations")
@CrossOrigin(origins = "${frontend.url}")
public class ClosestPointsController {

    @Autowired
    private ClosestPointsService closestPointsService;

    @GetMapping("/nearby/{firebaseUid}")
    public ResponseEntity<List<ExemptOrganizationEntityFrontEndDTO>> getNearbyLocations(@PathVariable String firebaseUid) {
        List<ExemptOrganizationEntityFrontEndDTO> locations = closestPointsService.findNearbyLocations(firebaseUid);
        return ResponseEntity.ok(locations);
    }

    @GetMapping("/bounds")
    public ResponseEntity<List<ExemptOrganizationEntityFrontEndDTO>> getLocationsInBounds(
            @RequestParam double north,
            @RequestParam double south,
            @RequestParam double east,
            @RequestParam double west) {
        List<ExemptOrganizationEntityFrontEndDTO> locations = closestPointsService.findLocationsInBounds(north, south, east, west);
        return ResponseEntity.ok(locations);
    }
}
