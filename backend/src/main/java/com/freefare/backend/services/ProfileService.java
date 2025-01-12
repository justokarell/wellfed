package com.freefare.backend.services;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.freefare.backend.dtosFromFrontend.UpdateInventoryRequestDTO;
import com.freefare.backend.entities.DonationEventEntity;
import com.freefare.backend.entities.DonationItemEntity;
import com.freefare.backend.exceptions.CustomIllegalArgumentException;
import com.freefare.backend.projections.InventoryItemsResponseProjection;
import com.freefare.backend.repositories.DonationEventRepository;
import com.freefare.backend.repositories.DonationItemRepository;
import com.freefare.backend.repositories.UserRepository;
import com.freefare.backend.repositories.InventoryItemRepository;
import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.entities.InventoryItemEntity;
import com.freefare.backend.exceptions.UserNotFoundException;
import com.freefare.backend.projections.DonationHistoryResponseProjection;
import com.freefare.backend.projections.DonationItemsResponseProjection;
import com.freefare.backend.dtosToFrontend.DonationHistoryResponseDTO;
import com.freefare.backend.dtosToFrontend.DonationItemResponseDTO;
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
import com.freefare.backend.exceptions.CustomResourceNotFoundException;
import com.freefare.backend.projections.DonationStatsProjection;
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
    private DonationItemRepository donationItemRepository;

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
        dto.setTotalValue(donation.getTotalValue());
        dto.setDonationItems(extractDonationItems(donation));
        dto.setVerificationStatus(donation.getVerificationStatus());
        return dto;
    }

    private List<DonationItemResponseDTO> extractDonationItems(DonationHistoryResponseProjection donation) {
        try {
            return donation.getDonationItems().stream()
                .map(this::parseJsonItems)
                .filter(items -> items != null)
                .flatMap(List::stream)
                .toList();
        } catch (Exception e) {
            e.printStackTrace();
            return new ArrayList<>();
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
            e.printStackTrace();
            return null;
        }
    }

    private DonationItemResponseDTO createDonationItemDTO(DonationItemResponseDTO source) {
        DonationItemResponseDTO dto = new DonationItemResponseDTO();
        dto.setItemName(source.getItemName());
        dto.setQuantity(source.getQuantity());
        dto.setUnitCostAtDonation(source.getUnitCostAtDonation());
        return dto;
    }

    private Map<String, Object> createPaginatedResponse(
            List<DonationHistoryResponseDTO> donations, 
            int totalItems, 
            int currentPage, 
            int pageSize) {
        Map<String, Object> response = new HashMap<>();
        response.put("donations", donations);
        response.put("totalItems", totalItems);
        response.put("currentPage", currentPage);
        response.put("totalPages", (int) Math.ceil((double) totalItems / pageSize));
        return response;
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
                csv.append(String.format("\"%s\",", date));
                csv.append(String.format("\"%s\"\n", time));
            }
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }
} 