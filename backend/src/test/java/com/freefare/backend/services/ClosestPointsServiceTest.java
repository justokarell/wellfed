package com.freefare.backend.services;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import com.freefare.backend.repositories.ExemptOrganizationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.List;

import static org.mockito.Mockito.when;

public class ClosestPointsServiceTest {

    @Mock
    private ExemptOrganizationRepository exemptOrganizationRepository;

    @InjectMocks
    private ClosestPointsService closestPointsService;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    public void testFindClosestPointsPerformance() {
        // Mock data setup
        List<ExemptOrganizationEntity> mockData = List.of(
                // Add mock entities here
        );
        when(exemptOrganizationRepository.findAllWithValidCoordinatesAndDeductibility()).thenReturn(mockData);

        // Test performance
        double totalTime = 0;
        int iterations = 10;
        for (int i = 0; i < iterations; i++) {
            long startTime = System.nanoTime();
            closestPointsService.findClosestPoints(40.7128, -74.0060);
            long endTime = System.nanoTime();
            totalTime += (endTime - startTime) / 1e6; // Convert to milliseconds
        }
        double averageTime = totalTime / iterations;
        System.out.println("Average execution time: " + averageTime + " ms");
    }
}
