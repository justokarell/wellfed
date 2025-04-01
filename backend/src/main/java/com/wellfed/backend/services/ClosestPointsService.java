package com.wellfed.backend.services;

import com.wellfed.backend.dtos.BoundingBoxDTO;
import com.wellfed.backend.dtosToFrontend.ExemptOrgFrontEndResponseDTO;
import com.wellfed.backend.dtosToFrontend.ExemptOrgFrontEndSingleDTO;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.exceptions.CustomIllegalArgumentException;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.projections.ExemptOrgFrontEndSingleProjection;
import com.wellfed.backend.repositories.ExemptOrgRepository;
import com.wellfed.backend.repositories.UserRepository;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ClosestPointsService {

    @Autowired
    private ExemptOrgRepository exemptOrganizationRepository;

    @Autowired
    private UserRepository userRepository;

    private static final double METERS_TO_DEGREE_CONVERSION = 111139.0;
    private static final double METER_DISTANCE_FROM_INPUT_COORDINATE = 1000.0;

    public ExemptOrgFrontEndResponseDTO findNearbyLocationsEntryPoint(String firebaseUid) {
        return findNearbyLocations(firebaseUid);
    }

    public ExemptOrgFrontEndResponseDTO findLocationsInBoundsEntryPoint(double north, double south, double east, double west) {
        return findLocationsInBounds(north, south, east, west);
    }

    private ExemptOrgFrontEndResponseDTO findNearbyLocations(String firebaseUid) {
        List<ExemptOrgFrontEndSingleDTO> organizationDTOs;

        // Find user
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + firebaseUid));

        // Calculate User Bounds
        Point userLocation = user.getCoordinates();
        BoundingBoxDTO userBounds = calculateUserBounds(userLocation);

        // Create user coordinates list
        List<Double> userCoordinates = Arrays.asList(userLocation.getX(), userLocation.getY());

        // Try finding locations in the bounding box
        List<ExemptOrgFrontEndSingleProjection> boundingBoxOrganizationProjections = exemptOrganizationRepository
                .findOrganizationsInBounds(userBounds.getWest(), userBounds.getSouth(), userBounds.getEast(), userBounds.getNorth());

        if (!boundingBoxOrganizationProjections.isEmpty()) {
            organizationDTOs = transformProjectionToDTO(boundingBoxOrganizationProjections);
            return new ExemptOrgFrontEndResponseDTO(organizationDTOs, userBounds, userCoordinates);

        // If bounding box locations are empty, find the nearest 20
        } else {
            List<ExemptOrgFrontEndSingleProjection> nearestOrganizationProjections = exemptOrganizationRepository
                    .findNearestOrganizations(userLocation.getX(), userLocation.getY());
            organizationDTOs = transformProjectionToDTO(nearestOrganizationProjections);
            
            // Calculate the bounding box to center the map, including the user's location
            BoundingBoxDTO loadingBoundingBox = calculateLoadingBoundingBox(organizationDTOs, userLocation);
            return new ExemptOrgFrontEndResponseDTO(organizationDTOs, loadingBoundingBox, userCoordinates);
        }
    }

    private ExemptOrgFrontEndResponseDTO findLocationsInBounds(double north, double south, double east, double west) {
        List<ExemptOrgFrontEndSingleDTO> organizations = transformProjectionToDTO(
                exemptOrganizationRepository.findOrganizationsInBounds(west, south, east, north));

        return new ExemptOrgFrontEndResponseDTO(organizations);
    }

    private BoundingBoxDTO calculateUserBounds(Point userLocation) {
        double latitude = userLocation.getY();
        double longitude = userLocation.getX();

        // Approximate conversion from meters to degrees
        double metersToDegreesLat = METER_DISTANCE_FROM_INPUT_COORDINATE / METERS_TO_DEGREE_CONVERSION;
        double metersToDegreesLon = METER_DISTANCE_FROM_INPUT_COORDINATE / (METERS_TO_DEGREE_CONVERSION * Math.cos(Math.toRadians(latitude)));

        double north = latitude + metersToDegreesLat;
        double south = latitude - metersToDegreesLat;
        double east = longitude + metersToDegreesLon;
        double west = longitude - metersToDegreesLon;

        return new BoundingBoxDTO(west, south, east, north);
    }

    private BoundingBoxDTO calculateLoadingBoundingBox(List<ExemptOrgFrontEndSingleDTO> dtos, Point userLocation) {
        // Validate input
        if (dtos == null || dtos.isEmpty()) {
            return new BoundingBoxDTO(userLocation.getX(), userLocation.getY(), userLocation.getX(), userLocation.getY());
        }

        // Initialize boundaries with user's location
        double minLon = userLocation.getX(); // West
        double minLat = userLocation.getY(); // South

        double maxLon = userLocation.getX(); // East
        double maxLat = userLocation.getY(); // North

        for (ExemptOrgFrontEndSingleDTO exemptOrg : dtos) {

            double lat = exemptOrg.getLatitude();
            double lon = exemptOrg.getLongitude();

            // Validate coordinates
            if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
                throw new CustomIllegalArgumentException("Invalid latitude or longitude value in projections");
            }

            minLat = Math.min(minLat, lat);
            maxLat = Math.max(maxLat, lat);
            minLon = Math.min(minLon, lon);
            maxLon = Math.max(maxLon, lon);
        }

        // Handle International Date Line wraparound
        if (Math.abs(maxLon - minLon) > 180) {
            maxLon = maxLon < 0 ? maxLon + 360 : maxLon;
            minLon = minLon < 0 ? minLon + 360 : minLon;
        }

        return new BoundingBoxDTO(minLon, minLat, maxLon, maxLat);
    }

    private List<ExemptOrgFrontEndSingleDTO> transformProjectionToDTO(List<ExemptOrgFrontEndSingleProjection> projections) {
        return projections.stream()
                .map(p -> new ExemptOrgFrontEndSingleDTO(
                        p.getEin(),
                        p.getName(),
                        p.getAddress(),
                        getNteeCodeType(p.getNteeCd()),
                        p.getLongitude(),
                        p.getLatitude(),
                        p.getIsWellfedUser(),
                        p.getCurrentlyAcceptingDonations(),
                        p.getDonationInstructions(),
                        p.getAvailabilityInfo()
                )
                )
                .collect(Collectors.toList());
    }

    private String getNteeCodeType(String nteeCode) {
        Map<String, String> nteeTypes = Map.ofEntries(
                Map.entry("B94", "Parent & Teacher Groups"),
                Map.entry("G12", "Fund Raising & Fund Distribution"),
                Map.entry("K30", "Food Programs"),
                Map.entry("K31", "Food Bank"),
                Map.entry("K35", "Soup Kitchen"),
                Map.entry("K36", "Meals on Wheels"),
                Map.entry("L41", "Homeless Shelter"),
                Map.entry("X19", "Support N.E.C."),
                Map.entry("X20", "Christianity"),
                Map.entry("X21", "Protestant"),
                Map.entry("X22", "Roman Catholic"),
                Map.entry("X30", "Judaism"),
                Map.entry("X40", "Islam"),
                Map.entry("X50", "Buddhism"),
                Map.entry("X70", "Hinduism"),
                Map.entry("X90", "Interfaith Coalitions"),
                Map.entry("X99", "Religion-Related N.E.C."),
                Map.entry("Y40", "Fraternal Societies"),
                Map.entry("Y41", "Fraternal Beneficiary Societies"),
                Map.entry("Y42", "Domestic Fraternal Societies")
        );
        return nteeCode + " - " + nteeTypes.getOrDefault(nteeCode, "Tax Exempt Org");
    }
}
