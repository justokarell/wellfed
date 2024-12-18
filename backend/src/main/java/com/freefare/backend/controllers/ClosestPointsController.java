package com.freefare.backend.controllers;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import com.freefare.backend.services.ClosestPointsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/closest-points")
public class ClosestPointsController {

    @Autowired
    private ClosestPointsService closestPointsService;

    @GetMapping
    public List<ExemptOrganizationEntity> getClosestPoints() {
        // Dummy coordinates for testing
        double latitude = 40.7128;
        double longitude = -74.0060;
        return closestPointsService.findClosestPoints(latitude, longitude);
    }
}
