package com.freefare.backend.services;

import com.freefare.backend.repositories.UserRepository;
import com.freefare.backend.repositories.DonationEventRepository;
import com.freefare.backend.repositories.DonationItemRepository;
import com.freefare.backend.repositories.ExemptOrgRepository;
import com.freefare.backend.entities.ExemptOrgEntity;
import com.freefare.backend.entities.ExemptOrgFrontEndSingleProjection;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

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

    public List<ExemptOrgEntity> einLookupEntryPoint(String ein) {
        return einLookup(ein);
    }

    private List<ExemptOrgEntity> einLookup(String ein) {
        if (ein.isEmpty()) {
            throw new IllegalArgumentException("EIN cannot be empty");
        }
        return exemptOrgRepository.findByEinStartsWith(ein);
    }

    public List<ExemptOrgFrontEndSingleProjection> stateAndNameLookupEntryPoint(String state, String name) {
        return stateAndNameLookup(state, name);
    }

    private List<ExemptOrgFrontEndSingleProjection> stateAndNameLookup(String state, String name) {
        if (state.isEmpty() || name.isEmpty()) {
            throw new IllegalArgumentException("State and name cannot be empty");
        }
        return exemptOrgRepository.findByStateAndNameStartsWith(state, name);
    }
} 