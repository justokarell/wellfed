package com.freefare.backend.services;

import com.freefare.backend.dtosFrontend.ExemptOrganizationEntityFrontEndDTO;
import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.projections.ExemptOrganizationFrontEndProjection;
import com.freefare.backend.repositories.ExemptOrganizationRepository;
import com.freefare.backend.repositories.UserRepository;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.freefare.backend.exceptions.UserNotFoundException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ClosestPointsService {

    @Autowired
    private ExemptOrganizationRepository exemptOrganizationRepository;

    @Autowired
    private UserRepository userRepository;
    
    private static final double METERS_TO_DEGREE_CONVERSION = 111139.0;
    private static final double METER_DISTANCE_FROM_INPUT_COORDINATE = 1000.0;

    public List<ExemptOrganizationEntityFrontEndDTO> findNearbyLocationsForUser(String firebaseUid) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
            .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + firebaseUid));

        Point userLocation = user.getCoordinates();
        List<ExemptOrganizationFrontEndProjection> projections = exemptOrganizationRepository
                .findNearestOrganizations(userLocation.getX(), userLocation.getY());

        return transformProjectionToDTO(projections);
    }

    public List<ExemptOrganizationEntityFrontEndDTO> findNearbyLocationsForUserWithBounds(String firebaseUid) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
            .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + firebaseUid));

        // Calculate bounds within 1000 meters North, South, East, West of input coordinate
        double[] bounds = calculateBounds(user.getCoordinates());
        double north = bounds[0];
        double south = bounds[1];
        double east = bounds[2];
        double west = bounds[3];

        List<ExemptOrganizationFrontEndProjection> projections = exemptOrganizationRepository
                .findOrganizationsInBounds(north, south, east, west);

        return transformProjectionToDTO(projections);
    }

    public List<ExemptOrganizationEntityFrontEndDTO> findLocationsInBounds(double north, double south, double east, double west) {
        List<ExemptOrganizationFrontEndProjection> orgsInBounds = exemptOrganizationRepository
            .findOrganizationsInBounds(north, south, east, west);

        return transformProjectionToDTO(orgsInBounds);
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

    private List<ExemptOrganizationEntityFrontEndDTO> transformProjectionToDTO(List<ExemptOrganizationFrontEndProjection> projections) {
        return projections.stream()
                .map(p -> {
                    List<Double> coordinates = null;

                    // Convert WKT string to Point and extract longitude/latitude
                    String wkt = p.getCoordinates();
                    if (wkt != null && wkt.startsWith("POINT")) {
                        String coordinatesString = wkt.substring(wkt.indexOf('(') + 1, wkt.indexOf(')'));
                        String[] lngLat = coordinatesString.split(" ");
                        coordinates = List.of(Double.parseDouble(lngLat[0]), Double.parseDouble(lngLat[1]));
                    }

                    return new ExemptOrganizationEntityFrontEndDTO(
                            p.getEin(),
                            p.getName(),
                            p.getAddress(),
                            getNteeCodeType(p.getNteeCd()),
                            coordinates
                    );

                })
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
