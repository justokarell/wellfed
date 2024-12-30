package com.freefare.backend.services;

import com.freefare.backend.dtosFrontend.ExemptOrgFrontEndSingleDTO;
import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.projections.ExemptOrgFrontEndSingleProjection;
import com.freefare.backend.repositories.ExemptOrgRepository;
import com.freefare.backend.repositories.UserRepository;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.freefare.backend.exceptions.UserNotFoundException;
import com.freefare.backend.dtosFrontend.ExemptOrgFrontEndResponseDTO;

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

    public ExemptOrgFrontEndResponseDTO findNearbyLocations(String firebaseUid) {
        List<ExemptOrgFrontEndSingleDTO> organizations;
        List<Double> centroid;

        // Find user
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + firebaseUid));

        Point userLocation = user.getCoordinates();
        double[] bounds = calculateBounds(userLocation);

        // Try finding locations in the bounding box
        List<ExemptOrgFrontEndSingleProjection> boundingBoxLocations = exemptOrganizationRepository
                .findOrganizationsInBounds(bounds[0], bounds[1], bounds[2], bounds[3]);

        if (!boundingBoxLocations.isEmpty()) {
            organizations = transformProjectionToDTO(boundingBoxLocations);
            centroid = List.of(userLocation.getX(), userLocation.getY());
            return new ExemptOrgFrontEndResponseDTO(organizations, centroid);

        // If bounding box locations are empty, find the nearest 20
        } else {
            List<ExemptOrgFrontEndSingleProjection> nearestOrganizationProjections = exemptOrganizationRepository
                    .findNearestOrganizations(userLocation.getX(), userLocation.getY());
            organizations = transformProjectionToDTO(nearestOrganizationProjections);
            
            // Calculate the centroid including the user's location
            centroid = calculateCentroid(organizations, userLocation);
            return new ExemptOrgFrontEndResponseDTO(organizations, centroid);
        }
    }

    public ExemptOrgFrontEndResponseDTO findLocationsInBounds(double north, double south, double east, double west) {
        List<ExemptOrgFrontEndSingleDTO> organizations = transformProjectionToDTO(
                exemptOrganizationRepository.findOrganizationsInBounds(north, south, east, west));

        return new ExemptOrgFrontEndResponseDTO(organizations, null);
    }

    private double[] calculateBounds(Point userLocation) {
        double latitude = userLocation.getY();
        double longitude = userLocation.getX();

        // Approximate conversion from meters to degrees
        double metersToDegreesLat = METER_DISTANCE_FROM_INPUT_COORDINATE / METERS_TO_DEGREE_CONVERSION;
        double metersToDegreesLon = METER_DISTANCE_FROM_INPUT_COORDINATE / (METERS_TO_DEGREE_CONVERSION * Math.cos(Math.toRadians(latitude)));

        double north = latitude + metersToDegreesLat;
        double south = latitude - metersToDegreesLat;
        double east = longitude + metersToDegreesLon;
        double west = longitude - metersToDegreesLon;

        return new double[]{north, south, east, west};
    }

    private List<Double> calculateCentroid(List<ExemptOrgFrontEndSingleDTO> dtos, Point userLocation) {
        double sumX = userLocation.getX();
        double sumY = userLocation.getY();
        int count = dtos.size() + 1; // Have to include user's location

        for (ExemptOrgFrontEndSingleDTO dto : dtos) {
            sumX += dto.getLongitude();
            sumY += dto.getLatitude();
            }

        return List.of(sumX / count, sumY / count);
    }

    private List<Double[]> calculateMinMaxCoordinates(List<ExemptOrgFrontEndSingleDTO> projections, Point userLocation) {
        double minLat = userLocation.getY();
        double maxLat = userLocation.getY();
        double minLon = userLocation.getX();
        double maxLon = userLocation.getX();

        for (ExemptOrgFrontEndSingleDTO exemptOrg : projections) {
            double lat = exemptOrg.getLatitude();
            double lon = exemptOrg.getLongitude();

            if (lat < minLat) minLat = lat;
            if (lat > maxLat) maxLat = lat;
            if (lon < minLon) minLon = lon;
            if (lon > maxLon) maxLon = lon;
        }

        return List.of(new Double[]{minLat, maxLat}, new Double[]{minLon, maxLon});
    }

    private List<ExemptOrgFrontEndSingleDTO> transformProjectionToDTO(List<ExemptOrgFrontEndSingleProjection> projections) {
        return projections.stream()
                .map(p -> new ExemptOrgFrontEndSingleDTO(
                        p.getEin(),
                        p.getName(),
                        p.getAddress(),
                        getNteeCodeType(p.getNteeCd()),
                        p.getLongitude(),
                        p.getLatitude()
                )
                )
                .collect(Collectors.toList());
    }

    private String getNteeCodeType(String nteeCode) {
        Map<String, String> nteeTypes = Map.ofEntries(
                Map.entry("K30", "Food Programs"),
                Map.entry("K31", "Food Bank"),
                Map.entry("K35", "Soup Kitchen"),
                Map.entry("K36", "Meals on Wheels"),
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
