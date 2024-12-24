package com.freefare.backend.controllers;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import com.freefare.backend.services.ClosestPointsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/closest-points")
public class ClosestPointsController {

    @Autowired
    private ClosestPointsService closestPointsService;

    @GetMapping("/dummy")
    public List<Map<String, Object>> getClosestPoints() {
        // Dummy coordinates for testing
        double latitude = 40.7367;
        double longitude = -73.9899;
        List<ExemptOrganizationEntity> closestPoints = closestPointsService.findClosestPoints(latitude, longitude);
        return closestPointsService.transformToJsonObjects(closestPoints);
    }
}
