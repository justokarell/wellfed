package com.freefare.backend.services;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import com.freefare.backend.repositories.ExemptOrganizationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ClosestPointsService {

    @Autowired
    private ExemptOrganizationRepository exemptOrganizationRepository;

    public List<ExemptOrganizationEntity> findClosestPoints(double latitude, double longitude) {
        List<ExemptOrganizationEntity> allOrganizations = exemptOrganizationRepository.findAllWithValidCoordinatesAndDeductibility();

        return allOrganizations.stream()
                .filter(this::isValidOrganization)
                .sorted(Comparator.comparingDouble(org -> {
                    double orgLatitude = org.getCoordinates().getY();
                    double orgLongitude = org.getCoordinates().getX();
                    return haversineDistanceSquared(latitude, longitude, orgLatitude, orgLongitude);
                }))
                .limit(10)
                .collect(Collectors.toList());
    }

    /**
     * Transforms a list of ExemptOrganizationEntity objects into a list of JSON-like objects.
     * Each object contains id, name, position (longitude, latitude), address, and type.
     * MapBox expects the position to be in (longitude, latitude) ordering
     */
    public List<Map<String, Object>> transformToJsonObjects(List<ExemptOrganizationEntity> organizations) {
        return organizations.stream().map(org -> {
            Map<String, Object> jsonObject = new HashMap<>();
            jsonObject.put("id", org.getEin()); // Using EIN as a temporary ID
            jsonObject.put("name", org.getName());
            jsonObject.put("position", List.of(org.getCoordinates().getX(), org.getCoordinates().getY()));
            jsonObject.put("type", "Food Donation Service");
            jsonObject.put("address", org.getStreet() + ", " + org.getCity() + ", " + org.getState() + " " + org.getZip());
            return jsonObject;
        }).collect(Collectors.toList());
    }

    private double haversineDistanceSquared(double lat1, double lon1, double lat2, double lon2) {
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        return a; // Squared distance
    }
    /**
     * Checks if an organization is valid based on specific criteria:
     * - Latitude and longitude must not be null.
     * - Deductibility must be '1' which indicates the tax deduction applies to this organization.
     * - NTEE code must be one of the following:
     *   - K30: Food Programs
     *   - K31: Food Banks & Pantries
     *   - K35: Soup Kitchens
     *   - K36: Meals on Wheels
     *
     *
     *   Other codes that may or may not work:
     *   - K34: Congregate Meals: Orgs that provide hot meals for elderly individuals + disabled adults
     *   - P29: Thrift Shops
     *   - P60: Emergency Assistance
     *   - P62: Victims Services
     */
    private boolean isValidOrganization(ExemptOrganizationEntity org) {
        return org.getCoordinates() != null &&
               "1".equals(org.getDeductibility()) &&
               List.of("K30", "K31", "K35", "K36").contains(org.getNteeCd());
    }
}
