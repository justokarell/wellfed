package com.freefare.backend.services;

import com.freefare.backend.dtosToFrontend.ExemptOrgAutocompleteLookupDTO;
import com.freefare.backend.projections.ExemptOrgAutocompleteLookupProjection;
import com.freefare.backend.projections.ExemptOrgFrontEndSingleProjection;
import com.freefare.backend.repositories.UserRepository;
import com.freefare.backend.repositories.DonationEventRepository;
import com.freefare.backend.repositories.DonationItemRepository;
import com.freefare.backend.repositories.ExemptOrgRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DonationService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DonationEventRepository donationEventRepository;

    @Autowired
    private DonationItemRepository donationItemRepository;

    @Autowired
    private ExemptOrgRepository exemptOrgRepository;

    public List<ExemptOrgAutocompleteLookupDTO> einLookupEntryPoint(String ein) {
        return einLookup(ein);
    }

    public List<ExemptOrgAutocompleteLookupDTO> stateAndNameLookupEntryPoint(String state, String name) {
        return stateAndNameLookup(state, name);
    }

    private List<ExemptOrgAutocompleteLookupDTO> einLookup(String ein) {
        if (ein.isEmpty()) {
            throw new IllegalArgumentException("EIN cannot be empty");
        }

        // Utilizes index in query if lowercase and '%' is appended afterwards
        // instead of having LIKE(CONCAT(:name, '%')) which doesn't use the index since it doesn't know
        // the results of CONCAT at query planning time
        ein += '%';

        List<ExemptOrgAutocompleteLookupProjection> projections = exemptOrgRepository.findByEinStartsWith(ein);

        return projections.stream()
            .map(projection -> new ExemptOrgAutocompleteLookupDTO(
                projection.getEin(),
                projection.getName(),
                projection.getAddress()
            ))
            .collect(Collectors.toList());
    }

    private List<ExemptOrgAutocompleteLookupDTO> stateAndNameLookup(String state, String name) {
        if (state.isEmpty() || name.isEmpty()) {
            throw new IllegalArgumentException("State and name cannot be empty");
        }

        // Utilizes index in query if lowercase and '%' is appended afterwards
        // instead of having LIKE(CONCAT(:name, '%')) which doesn't use the index since it doesn't know
        // the results of CONCAT at query planning time
        name += "%";

        List<ExemptOrgAutocompleteLookupProjection> projections = 
            exemptOrgRepository.findByStateAndNameStartsWith(state, name);

        return projections.stream()
            .map(projection -> new ExemptOrgAutocompleteLookupDTO(
                projection.getEin(),
                projection.getName(),
                projection.getAddress()
            ))
            .collect(Collectors.toList());
    }
} 