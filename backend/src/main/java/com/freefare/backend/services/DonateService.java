package com.freefare.backend.services;

import com.freefare.backend.repositories.UserRepository;
import com.freefare.backend.repositories.DonationEventRepository;
import com.freefare.backend.repositories.DonationItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class DonateService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DonationEventRepository donationEventRepository;

    @Autowired
    private DonationItemRepository donationItemRepository;
} 