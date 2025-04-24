package com.wellfed.backend.services;

import com.wellfed.backend.dtosFromFrontend.DonationRequestDTO;
import com.wellfed.backend.dtosToFrontend.DonationHistoryResponseDTO;
import com.wellfed.backend.dtosToFrontend.DonationItemResponseDTO;
import com.wellfed.backend.dtosToFrontend.ExemptOrgAutocompleteLookupDTO;
import com.wellfed.backend.entities.DonationEventEntity;
import com.wellfed.backend.entities.DonationItemEntity;
import com.wellfed.backend.entities.ExemptOrgEntity;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.enums.BusinessStatus;
import com.wellfed.backend.enums.DonationVerificationStatus;
import com.wellfed.backend.exceptions.CustomIllegalArgumentException;
import com.wellfed.backend.exceptions.ExemptOrgNotFoundException;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.projections.ExemptOrgAutocompleteLookupProjection;
import com.wellfed.backend.repositories.DonationEventRepository;
import com.wellfed.backend.repositories.ExemptOrgRepository;
import com.wellfed.backend.repositories.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.ZoneId;
import java.time.ZonedDateTime;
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
    private ExemptOrgRepository exemptOrgRepository;

    public List<ExemptOrgAutocompleteLookupDTO> einLookupEntryPoint(String ein) {
        return einLookup(ein);
    }

    public List<ExemptOrgAutocompleteLookupDTO> stateAndNameLookupEntryPoint(String state, String name) {
        return stateAndNameLookup(state, name);
    }

    @Transactional
    public DonationHistoryResponseDTO createDonationEntryPoint(DonationRequestDTO donationRequestDTO, String firebaseUid) {
        return createDonation(donationRequestDTO, firebaseUid);
    }

    private List<ExemptOrgAutocompleteLookupDTO> einLookup(String ein) {
        if (ein.isEmpty()) {
            throw new CustomIllegalArgumentException("EIN cannot be empty");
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
            throw new CustomIllegalArgumentException("State and name cannot be empty");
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

    private DonationHistoryResponseDTO createDonation(DonationRequestDTO donationRequest, String firebaseUid) {
        // Initialize totalValue as a BigDecimal
        final BigDecimal[] totalValue = {BigDecimal.ZERO};

        // 1. Get the user from firebase auth id
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        if (user.getBusinessStatus() != BusinessStatus.FOR_PROFIT) {
            throw new CustomIllegalArgumentException("Only For-Profit Businesses can post donations");
        }

        // 2. Get the exempt organization
        ExemptOrgEntity exemptOrg = exemptOrgRepository.findByEin(donationRequest.getEin())
                .orElseThrow(() -> new ExemptOrgNotFoundException("Organization not found"));

        // 3. Create donation event
        DonationEventEntity donationEvent = new DonationEventEntity();
        donationEvent.setUser(user);
        donationEvent.setDonationDate(ZonedDateTime.now(ZoneId.of(donationRequest.getTimeZone())));
        donationEvent.setExemptOrg(exemptOrg);
        donationEvent.setVerificationStatus(DonationVerificationStatus.UNVERIFIED);

        // Save the donation event first to get its ID
        donationEvent = donationEventRepository.save(donationEvent);

        // 4. Create donation items and calculate totalValue
        DonationEventEntity finalDonationEvent = donationEvent;
        List<DonationItemEntity> donationItems = donationRequest.getLineItems().stream()
                .map(lineItem -> {
                    DonationItemEntity item = new DonationItemEntity();
                    item.setDonationEvent(finalDonationEvent);
                    item.setItemName(lineItem.getItemName());

                    // Parse quantity and unit cost
                    int quantity;
                    BigDecimal unitCost;

                    try {
                        quantity = Integer.parseInt(lineItem.getQuantity());
                        unitCost = new BigDecimal(lineItem.getUnitCost());
                    } catch (NumberFormatException e) {
                        throw new CustomIllegalArgumentException("Invalid input for quantity or unit cost: "
                                + lineItem.getQuantity() + ", "
                                + lineItem.getUnitCost());
                    }

                    // Set fields
                    item.setQuantity(quantity);
                    item.setUnitCostAtDonation(unitCost);

                    // Accumulate totalValue
                    totalValue[0] = totalValue[0].add(unitCost.multiply(BigDecimal.valueOf(quantity)));

                    return item;
                })
                .collect(Collectors.toList());

        //5. Set Total Value
        donationEvent.setTotalValue(totalValue[0]);

        // 6. Save all donation items
        donationEvent.setDonationItems(donationItems);
        donationEvent = donationEventRepository.save(donationEvent);

        // 7. Create response with donation data in the format expected by the frontend
        DonationHistoryResponseDTO donationHistoryResponseDTO = new DonationHistoryResponseDTO();

        // Convert the donation event to match DonationHistory structure
        donationHistoryResponseDTO.setExtId(donationEvent.getExtId());
        donationHistoryResponseDTO.setEin(exemptOrg.getEin());
        donationHistoryResponseDTO.setDonationDate(donationEvent.getDonationDate().toInstant());
        donationHistoryResponseDTO.setExemptOrgName(exemptOrg.getName());
        donationHistoryResponseDTO.setTotalValue(donationEvent.getTotalValue());
        donationHistoryResponseDTO.setVerificationStatus(donationEvent.getVerificationStatus());

        // Convert donation items
        List<DonationItemResponseDTO> donationItemResponseDTOS = new ArrayList<>();
        for (DonationItemEntity item : donationItems) {
            DonationItemResponseDTO donationItemResponseDTO = new DonationItemResponseDTO();
            donationItemResponseDTO.setItemName(item.getItemName());
            donationItemResponseDTO.setQuantity(item.getQuantity());
            donationItemResponseDTO.setUnitCostAtDonation(item.getUnitCostAtDonation());

            donationItemResponseDTOS.add(donationItemResponseDTO);
        }
        donationHistoryResponseDTO.setDonationItems(donationItemResponseDTOS);

        return donationHistoryResponseDTO;
    }
} 