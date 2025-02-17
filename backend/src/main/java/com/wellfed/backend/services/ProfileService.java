package com.wellfed.backend.services;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wellfed.backend.dtosFromFrontend.NonProfitProfileOverviewUpdateDTO;
import com.wellfed.backend.dtosFromFrontend.UpdateInventoryRequestDTO;
import com.wellfed.backend.dtosToFrontend.NonProfitProfileOverviewResponseDTO;
import com.wellfed.backend.entities.ExemptOrgEntity;
import com.wellfed.backend.enums.BusinessStatus;
import com.wellfed.backend.exceptions.CustomIllegalArgumentException;
import com.wellfed.backend.projections.InventoryItemsResponseProjection;
import com.wellfed.backend.repositories.DonationEventRepository;
import com.wellfed.backend.repositories.ExemptOrgRepository;
import com.wellfed.backend.repositories.UserRepository;
import com.wellfed.backend.repositories.InventoryItemRepository;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.entities.InventoryItemEntity;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.projections.DonationHistoryResponseProjection;
import com.wellfed.backend.dtosToFrontend.DonationHistoryResponseDTO;
import com.wellfed.backend.dtosToFrontend.DonationItemResponseDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.ArrayList;
import java.math.BigDecimal;
import java.util.Set;
import java.util.HashSet;
import java.util.HashMap;
import java.util.Objects;
import com.wellfed.backend.projections.DonationStatsProjection;
import java.nio.charset.StandardCharsets;

@Service
public class ProfileService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private InventoryItemRepository inventoryItemRepository;

    @Autowired
    private DonationEventRepository donationEventRepository;

    @Autowired
    private EmailService emailService;
    @Autowired
    private ExemptOrgRepository exemptOrgRepository;

    public List<InventoryItemsResponseProjection> getInventoryItemsEntryPoint(String firebaseUid) {
        return getInventoryItems(firebaseUid);
    }

    private List<InventoryItemsResponseProjection> getInventoryItems(String firebaseUid) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
            .orElseThrow(() -> new UserNotFoundException("User not found"));

        return inventoryItemRepository.findByUserId(user.getId());
    }

    @Transactional
    public void updateInventoryEntryPoint(String firebaseUid, List<UpdateInventoryRequestDTO> updateRequest) {
        updateInventory(firebaseUid, updateRequest);
    }


    private void updateInventory(String firebaseUid, List<UpdateInventoryRequestDTO> updateRequest) {
        try {
            // Validate all items first
            for (UpdateInventoryRequestDTO item : updateRequest) {
                if (item.getName() == null || item.getName().trim().isEmpty()) {
                    throw new CustomIllegalArgumentException("Item name cannot be empty");
                }
                try {
                    BigDecimal cost = new BigDecimal(item.getCost());
                    if (cost.compareTo(BigDecimal.ZERO) < 0) {
                        throw new CustomIllegalArgumentException("Item cost cannot be negative");
                    }
                } catch (NumberFormatException e) {
                    throw new CustomIllegalArgumentException("Invalid cost format provided");
                }
            }

            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

            // Single query to get current items with their extIds
            Map<String, InventoryItemEntity> currentItems = inventoryItemRepository
                .findAllByUserId(user.getId())
                .stream()
                .collect(Collectors.toMap(
                    InventoryItemEntity::getExtId,
                    item -> item
                ));

            // Prepare batch operations
            List<InventoryItemEntity> itemsToSave = new ArrayList<>();
            Set<String> processedExtIds = new HashSet<>();

            // Process all items in a single pass
            for (UpdateInventoryRequestDTO item : updateRequest) {
                if (item.getExtId().startsWith("temp-")) {
                    // New item
                    InventoryItemEntity newItem = new InventoryItemEntity();
                    newItem.setUser(user);
                    newItem.setName(item.getName());
                    newItem.setCost(new BigDecimal(item.getCost()));
                    itemsToSave.add(newItem);
                } else {
                    InventoryItemEntity existingItem = currentItems.get(item.getExtId());
                    if (existingItem == null) continue;

                    BigDecimal newCost = new BigDecimal(item.getCost());
                    boolean needsUpdate = !existingItem.getName().equals(item.getName()) ||
                                         !existingItem.getCost().equals(newCost);

                    if (needsUpdate) {
                        existingItem.setName(item.getName());
                        existingItem.setCost(newCost);
                        itemsToSave.add(existingItem);
                    }
                }
                processedExtIds.add(item.getExtId());
            }

            // Delete items not in the update request
            Set<String> itemsToDelete = currentItems.keySet()
                .stream()
                .filter(extId -> !processedExtIds.contains(extId))
                .collect(Collectors.toSet());

            if (!itemsToDelete.isEmpty()) {
                inventoryItemRepository.deleteAllByExtIdIn(itemsToDelete);
            }

            // Save all updates and new items in one batch
            if (!itemsToSave.isEmpty()) {
                inventoryItemRepository.saveAll(itemsToSave);
            }
        } catch (NumberFormatException e) {
            throw new CustomIllegalArgumentException("Invalid cost format provided");
        }
    }

    public Map<String, Object> getDonationHistoryEntryPoint(String firebaseUid, int page, int size) {
        return getDonationHistory(firebaseUid, page, size);
    }

    private Map<String, Object> getDonationHistory(String firebaseUid, int page, int size) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
            .orElseThrow(() -> new UserNotFoundException("User not found"));

        List<DonationHistoryResponseProjection> donations =
            donationEventRepository.findByUserIdWithItemsPaginated(user.getId(), size, page * size);

        List<DonationHistoryResponseDTO> donationDTOs = donations.stream()
            .map(this::convertToDTO)
            .toList();

        DonationStatsProjection stats = donationEventRepository.getDonationStats(user.getId());

        Map<String, Object> response = new HashMap<>();
        response.put("donations", donationDTOs);
        response.put("totalItems", stats.getTotalDonations());
        response.put("uniqueOrganizations", stats.getUniqueOrganizations());
        response.put("currentPage", page);
        response.put("totalPages", (int) Math.ceil((double) stats.getTotalDonations() / size));
        response.put("totalValue", stats.getTotalValue());

        return response;
    }

    private DonationHistoryResponseDTO convertToDTO(DonationHistoryResponseProjection donation) {
        DonationHistoryResponseDTO dto = new DonationHistoryResponseDTO();
        dto.setExtId(donation.getExtId());
        dto.setDonationDate(donation.getDonationDate());
        dto.setExemptOrgName(donation.getExemptOrgName());
        dto.setEin(donation.getEin());
        dto.setTotalValue(donation.getTotalValue());
        dto.setDonationItems(extractDonationItems(donation));
        dto.setVerificationStatus(donation.getVerificationStatus());
        return dto;
    }

    private List<DonationItemResponseDTO> extractDonationItems(DonationHistoryResponseProjection donation) {
        try {
            return donation.getDonationItems().stream()
                .map(this::parseJsonItems)
                .filter(Objects::nonNull)
                .flatMap(List::stream)
                .toList();
        } catch (Exception e) {
            throw new CustomIllegalArgumentException("Error extracting donation items from donation history");
        }
    }

    private List<DonationItemResponseDTO> parseJsonItems(Object item) {
        try {
            String itemJson = item.toString();
            List<DonationItemResponseDTO> parsedItems = objectMapper.readValue(
                itemJson,
                    new TypeReference<>() {
                    }
            );

            return parsedItems.stream()
                .map(this::createDonationItemDTO)
                .toList();
        } catch (Exception e) {
            throw new CustomIllegalArgumentException("Error parsing JSON Donation Items");
        }
    }

    private DonationItemResponseDTO createDonationItemDTO(DonationItemResponseDTO source) {
        DonationItemResponseDTO dto = new DonationItemResponseDTO();
        dto.setItemName(source.getItemName());
        dto.setQuantity(source.getQuantity());
        dto.setUnitCostAtDonation(source.getUnitCostAtDonation());
        return dto;
    }

    public byte[] getAllDonationHistoryAsCsvEntryPoint(String firebaseUid, String startDate, String endDate, String timezone) {
        return getAllDonationHistoryAsCsv(firebaseUid, startDate, endDate, timezone);
    }

    private byte[] getAllDonationHistoryAsCsv(String firebaseUid, String startDate, String endDate, String timezone) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
            .orElseThrow(() -> new UserNotFoundException("User not found"));

        List<DonationHistoryResponseProjection> donations =
            donationEventRepository.findAllByUserIdAndDateRange(user.getId(), startDate, endDate, timezone);

        StringBuilder csv = new StringBuilder();
        csv.append("Description,Quantity,Total Estimated Value,Donee Organization,Date,Time\n");

        for (DonationHistoryResponseProjection donation : donations) {
            String orgName = donation.getExemptOrgName();
            String ein = donation.getEin();
            // Format date as "Month DD, YYYY"
            String date = donation.getDonationDate()
                .atZone(java.time.ZoneId.systemDefault())
                .format(java.time.format.DateTimeFormatter.ofPattern("MMMM dd, yyyy"));

            // Format time as "hh:mm a z" (e.g., "02:30 PM EDT")
            String time = donation.getDonationDate()
                .atZone(java.time.ZoneId.systemDefault())
                .format(java.time.format.DateTimeFormatter.ofPattern("hh:mm a z"));

            List<DonationItemResponseDTO> items = extractDonationItems(donation);

            for (DonationItemResponseDTO item : items) {
                csv.append(String.format("\"%s, unit cost of $%.2f\",",
                    item.getItemName(),
                    item.getUnitCostAtDonation().doubleValue()
                ));
                csv.append(String.format("%d,", item.getQuantity()));
                csv.append(String.format("$%.2f,",
                    item.getUnitCostAtDonation().multiply(BigDecimal.valueOf(item.getQuantity()))));
                csv.append(String.format("\"%s\",", orgName));
                csv.append(String.format("\"%s\",", ein));
                csv.append(String.format("\"%s\",", date));
                csv.append(String.format("\"%s\"\n", time));
            }
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional
    public void updateNonprofitOverviewPageDetailsEntryPoint(String firebaseUid, NonProfitProfileOverviewUpdateDTO nonProfitProfileOverviewUpdateDTO) {
        updateNonprofitOverviewPageDetails(firebaseUid, nonProfitProfileOverviewUpdateDTO);
    }

    private void updateNonprofitOverviewPageDetails(String firebaseUid, NonProfitProfileOverviewUpdateDTO nonProfitProfileOverviewUpdateDTO) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
            .orElseThrow(() -> new UserNotFoundException("User not found"));
        
        if (user.getBusinessStatus() != BusinessStatus.NON_PROFIT_VERIFIED) {
            throw new CustomIllegalArgumentException("Only verified non-profits can update their CC list");
        }

        ExemptOrgEntity exemptOrgEntity = exemptOrgRepository.findByEin(user.getEin())
                .orElseThrow( () -> new CustomIllegalArgumentException("Exempt org not found with User's EIN"));

        Set<String> ccEmails = nonProfitProfileOverviewUpdateDTO.getCcList();
        String donationInstructions = nonProfitProfileOverviewUpdateDTO.getDonationInstructions();

        if (ccEmails.size() > 6) {
            throw new CustomIllegalArgumentException("Maximum 6 CC emails allowed");
        }

        // Validate each email
        if (!ccEmails.isEmpty()) {
            for (String ccEmail : ccEmails) {
                if (!emailService.isValidEmail(ccEmail)) {
                    throw new CustomIllegalArgumentException("Invalid email address: " + ccEmail);
                }
            }
        }
        
        user.setNonProfitCcEmails(ccEmails);
        userRepository.save(user);

        exemptOrgEntity.setDonationInstructions(donationInstructions);
        exemptOrgEntity.setCurrentlyAcceptingDonations(nonProfitProfileOverviewUpdateDTO.isCurrentlyAcceptingDonations());
        exemptOrgRepository.save(exemptOrgEntity);

    }

    public NonProfitProfileOverviewResponseDTO getNonprofitOverviewPageDetailsEntryPoint(String firebaseUid) {
        return getNonprofitOverviewPageDetails(firebaseUid);
    }

    private NonProfitProfileOverviewResponseDTO getNonprofitOverviewPageDetails(String firebaseUid) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
            .orElseThrow(() -> new UserNotFoundException("User not found"));
        
        if (user.getBusinessStatus() != BusinessStatus.NON_PROFIT_VERIFIED) {
            throw new CustomIllegalArgumentException("Only verified non-profits can access CC list");
        }

        ExemptOrgEntity exemptOrgEntity = exemptOrgRepository.findByEin(user.getEin())
                .orElseThrow( () -> new CustomIllegalArgumentException("Exempt org not found with User's EIN"));

        NonProfitProfileOverviewResponseDTO nonProfitProfileOverviewResponseDTO = new NonProfitProfileOverviewResponseDTO();

        nonProfitProfileOverviewResponseDTO.setCcList(user.getNonProfitCcEmails() != null ? user.getNonProfitCcEmails() : Set.of());
        nonProfitProfileOverviewResponseDTO.setDonationInstructions(exemptOrgEntity.getDonationInstructions());
        nonProfitProfileOverviewResponseDTO.setCurrentlyAcceptingDonations(exemptOrgEntity.isCurrentlyAcceptingDonations());

        return nonProfitProfileOverviewResponseDTO;
    }
} 