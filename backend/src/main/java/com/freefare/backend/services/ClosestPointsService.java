package com.freefare.backend.services;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import com.freefare.backend.repositories.ExemptOrganizationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClosestPointsService {

    @Autowired
    private ExemptOrganizationRepository exemptOrganizationRepository;

    public List<ExemptOrganizationEntity> findClosestPoints(double latitude, double longitude) {
        List<ExemptOrganizationEntity> allOrganizations = exemptOrganizationRepository.findAllWithValidCoordinatesAndDeductibility();

        return allOrganizations.stream()
                .filter(this::isValidOrganization)
                .sorted(Comparator.comparingDouble(org -> haversineDistanceSquared(latitude, longitude, org.getLatitude().doubleValue(), org.getLongitude().doubleValue())))
                .limit(10)
                .collect(Collectors.toList());
    }

    private double haversineDistanceSquared(double lat1, double lon1, double lat2, double lon2) {
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        return a; // Squared distance
    }
    private boolean isValidOrganization(ExemptOrganizationEntity org) {
        return org.getLatitude() != null &&
               org.getLongitude() != null &&
               "1".equals(org.getDeductibility()) &&
               List.of("K31", "K35", "K36", "K40", "S31", "S32").contains(org.getNteeCd());
    }
}
