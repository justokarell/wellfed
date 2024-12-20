package com.freefare.backend.services;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import com.freefare.backend.repositories.ExemptOrganizationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.util.List;

import static org.mockito.Mockito.when;

@SpringBootTest
@Import(ClosestPointsService.class)
class ClosestPointsServiceTest {

    @Autowired
    private ExemptOrganizationRepository exemptOrganizationRepository;

    @Autowired
    private ClosestPointsService closestPointsService;


    @Disabled
    @Test
    public void testFindClosestPointsPerformance() {
        // Test real performance
        double totalTime = 0;
        int iterations = 10;
        for (int i = 0; i < iterations; i++) {
            long startTime = System.nanoTime();
            closestPointsService.findClosestPoints(40.7128, -74.0060);
            long endTime = System.nanoTime();
            totalTime += (endTime - startTime) / 1e6; // Convert to milliseconds
        }
        double averageTime = totalTime / iterations;
        System.out.println("Average execution time: " + (averageTime / 1000) + " seconds");
    }
}
