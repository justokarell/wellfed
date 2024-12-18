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
                .filter(org -> org.getLatitude() != null && org.getLongitude() != null && "1".equals(org.getDeductibility()))
                .sorted(Comparator.comparingDouble(org -> haversineDistance(latitude, longitude, org.getLatitude().doubleValue(), org.getLongitude().doubleValue())))
                .limit(10)
                .collect(Collectors.toList());
    }

    private double haversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final int EARTH_RADIUS = 6371; // Radius of the earth in km

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return EARTH_RADIUS * c; // Distance in km
    }
}
