package com.freefare.backend.services;

import com.freefare.backend.dtos.ExemptOrganizationEntityFrontEndDTO;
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

        double[] bounds = calculateBounds(user.getCoordinates(), 1500);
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

    private double[] calculateBounds(Point userLocation, double distanceMeters) {
        double latitude = userLocation.getY();
        double longitude = userLocation.getX();

        // Approximate conversion from meters to degrees
        double metersToDegreesLat = distanceMeters / METERS_TO_DEGREE_CONVERSION;
        double metersToDegreesLon = distanceMeters / (METERS_TO_DEGREE_CONVERSION * Math.cos(Math.toRadians(latitude)));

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
                            p.getNteeCd(),
                            coordinates
                    );

                })
                .collect(Collectors.toList());
    }

    private String getNteeCodeType(String nteeCode) {
        Map<String, String> nteeTypes = Map.of(
                "K30", "Food Programs",
                "K31", "Food Bank",
                "K35", "Soup Kitchen",
                "K36", "Meals on Wheels",
                "X19", "Support N.E.C.",
                "X20", "Christianity",
                "X21", "Protestant",
                "X22", "Roman Catholic",
                "X30", "Judaism",
                "X40", "Islam",
                "X50", "Buddhism",
                "X70", "Hinduism"
        );
        return nteeTypes.getOrDefault(nteeCode, "Tax Exempt Org");
    }
}
