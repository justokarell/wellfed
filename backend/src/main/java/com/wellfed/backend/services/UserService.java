package com.wellfed.backend.services;

import com.wellfed.backend.dtosToFrontend.UserAutocompleteLookupDTO;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.enums.BusinessStatus;
import com.wellfed.backend.exceptions.CustomIllegalArgumentException;
import com.wellfed.backend.exceptions.CustomResourceNotFoundException;
import com.wellfed.backend.exceptions.UserAlreadyExistsException;
import com.wellfed.backend.projections.UserAutocompleteLookupProjection;
import com.wellfed.backend.repositories.ExemptOrgRepository;
import com.wellfed.backend.repositories.UserRepository;
import org.apache.commons.lang3.StringUtils;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AddressValidationService addressValidationService;

    @Autowired
    private ExemptOrgRepository exemptOrgRepository;

    @Autowired
    private EmailService emailService;

    public UserEntity createUserEntryPoint(String firebaseUid, String email, String displayName,
                                           boolean emailVerified, String street, String city,
                                           String state, String zip, String ein, String phone,
                                           Set<String> nonProfitCcEmails) {

        return createUser(firebaseUid, email, displayName, emailVerified, street, city,
                state, zip, ein, phone, nonProfitCcEmails);
    }

    private String capitalize(String str) {
        if (StringUtils.isBlank(str)) {
            throw new CustomIllegalArgumentException("Address fields cannot be blank");
        }
        return str.toUpperCase();
    }

    private UserEntity createUser(String firebaseUid, String email, String displayName,
                               boolean emailVerified, String street, String city,
                                  String state, String zip, String ein, String phone,
                                  Set<String> nonProfitCcEmails) {
        if (userRepository.existsByFirebaseUid(firebaseUid)) {
            throw new UserAlreadyExistsException("User already exists");
        }

        if (ein != null && userRepository.existsByEin(ein)) {
            throw new UserAlreadyExistsException("This EIN is already associated with an existing account");
        }

        // Capitalize address components
        String capitalizedStreet = capitalize(street);
        String capitalizedCity = capitalize(city);
        String capitalizedState = capitalize(state);

        AddressValidationService.GeocodingResult geocodingResult = 
            addressValidationService.validateAndGeocode(
                capitalizedStreet, 
                capitalizedCity, 
                capitalizedState, 
                zip
            );

        GeometryFactory geometryFactory = new GeometryFactory();
        Point point = geometryFactory.createPoint(new Coordinate(geocodingResult.longitude(), geocodingResult.latitude()));
        point.setSRID(4326);

        UserEntity user = new UserEntity();
        user.setFirebaseUid(firebaseUid);
        user.setEmail(email);
        user.setDisplayName(displayName);
        user.setEmailVerified(emailVerified);
        user.setStreet(geocodingResult.street());
        user.setCity(geocodingResult.city());
        user.setState(geocodingResult.state());
        user.setZip(geocodingResult.zip());
        user.setCoordinates(point);

        // Set new fields if provided
        if (StringUtils.isNotBlank(phone)) {
            user.setPhone(phone);
        }

        if (nonProfitCcEmails != null && !nonProfitCcEmails.isEmpty()) {
            // Limit to 6 maximum CC emails like in ProfileService
            if (nonProfitCcEmails.size() > 6) {
                throw new CustomIllegalArgumentException("Maximum 6 CC emails allowed");
            }

            // Validate each email
            for (String ccEmail : nonProfitCcEmails) {
                if (!emailService.isValidEmail(ccEmail)) {
                    throw new CustomIllegalArgumentException("Invalid email address: " + ccEmail);
                }
            }

            user.setNonProfitCcEmails(nonProfitCcEmails);
        }

        // Determine business status based on EIN
        if (StringUtils.isNotBlank(ein)) {
            user.setEin(ein);

            user.setBusinessStatus(BusinessStatus.NON_PROFIT_UNVERIFIED);

            // Update the exempt org table if this user's EIN corresponds to an existing business in the exempt org table
            exemptOrgRepository.findByEin(ein).ifPresent(exemptOrg -> {
                exemptOrg.setWellFedUser(true);
                exemptOrg.setCurrentlyAcceptingDonations(true);
                exemptOrgRepository.save(exemptOrg);
            });

        } else {
            user.setBusinessStatus(BusinessStatus.FOR_PROFIT);
        }

        return userRepository.save(user);
    }

    public BusinessStatus getUserBusinessStatusEntryPoint(String firebaseUid) {
        return getUserBusinessStatus(firebaseUid);
    }

    private BusinessStatus getUserBusinessStatus(String firebaseUid) {
        return userRepository.findBusinessStatusByFirebaseUid(firebaseUid)
            .orElseThrow(() -> new CustomResourceNotFoundException("User not found"));
    }

    public List<UserAutocompleteLookupDTO> userEinLookupEntryPoint(String ein) {
        return userEinLookup(ein);
    }

    private List<UserAutocompleteLookupDTO> userEinLookup(String ein) {
        if (ein.isEmpty()) {
            throw new CustomIllegalArgumentException("EIN cannot be empty");
        }

        // Utilizes index in query if lowercase and '%' is appended afterwards
        // instead of having LIKE(CONCAT(:name, '%')) which doesn't use the index since it doesn't know
        // the results of CONCAT at query planning time
        ein += '%';

        List<UserAutocompleteLookupProjection> projections = userRepository.findByEinStartsWith(ein);

        return projections.stream()
                .map(projection -> new UserAutocompleteLookupDTO(
                        projection.getEin(),
                        projection.getName(),
                        projection.getAddress()
                ))
                .collect(Collectors.toList());
    }
} 
