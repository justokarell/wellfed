package com.freefare.backend.services;

import com.freefare.backend.dtosToFrontend.ExemptOrgAutocompleteLookupDTO;
import com.freefare.backend.projections.ExemptOrgAutocompleteLookupProjection;
import com.freefare.backend.repositories.UserRepository;
import com.freefare.backend.repositories.DonationEventRepository;
import com.freefare.backend.repositories.DonationItemRepository;
import com.freefare.backend.repositories.ExemptOrgRepository;
import com.freefare.backend.dtosFromFrontend.DonationRequestDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.freefare.backend.entities.DonationEventEntity;
import com.freefare.backend.entities.DonationItemEntity;
import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.entities.ExemptOrgEntity;
import jakarta.transaction.Transactional;
import com.freefare.backend.exceptions.UserNotFoundException;
import com.freefare.backend.exceptions.ExemptOrgNotFoundException;
import com.freefare.backend.exceptions.CustomIllegalArgumentException;
import com.freefare.backend.enums.DonationVerificationStatus;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.math.BigDecimal;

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

    @Autowired
    private PdfGenerationService pdfGenerationService;

//    @Autowired/
//    private DonationReceiptService webformService;

    public List<ExemptOrgAutocompleteLookupDTO> einLookupEntryPoint(String ein) {
        return einLookup(ein);
    }

    public List<ExemptOrgAutocompleteLookupDTO> stateAndNameLookupEntryPoint(String state, String name) {
        return stateAndNameLookup(state, name);
    }

    @Transactional
    public void createDonationEntryPoint(DonationRequestDTO donationRequestDTO, String firebaseUid) {
        createDonation(donationRequestDTO, firebaseUid);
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

    private void createDonation(DonationRequestDTO donationRequest, String firebaseUid) {
        // Initialize totalValue as a BigDecimal
        final BigDecimal[] totalValue = {BigDecimal.ZERO};

        // 1. Get the user from firebase auth id
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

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
        
        // 7. Generate PDF receipt
//        webformService.createDonationWebform(donationEvent, donationRequest.getTimeZone());
    }


} 