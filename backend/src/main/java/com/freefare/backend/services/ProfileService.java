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
        
        int totalDonations = donationEventRepository.countByUserId(user.getId());

        List<DonationHistoryResponseDTO> donationDTOs = donations.stream()
                .map(donation -> {
                    DonationHistoryResponseDTO dto = new DonationHistoryResponseDTO();
                    dto.setDonationDate(donation.getDonationDate());
                    dto.setExemptOrgName(donation.getExemptOrgName());
                    dto.setTotalValue(donation.getTotalValue());

                    try {
                        List<DonationItemResponseDTO> itemDTOs = donation.getDonationItems().stream()
                            .map(item -> {
                                try {
                                    String itemString = item.toString();
                                    List<DonationItemResponseDTO> temp = objectMapper.readValue(
                                            itemString, new TypeReference<List<DonationItemResponseDTO>>() {}
                                    );
                                    
                                    return temp.stream().map(titem -> {
                                        DonationItemResponseDTO itemDTO = new DonationItemResponseDTO();
                                        itemDTO.setItemName(titem.getItemName());
                                        itemDTO.setQuantity(titem.getQuantity());
                                        itemDTO.setUnitCostAtDonation(titem.getUnitCostAtDonation());
                                        return itemDTO;
                                    }).toList();
                                } catch (Exception e) {
                                    e.printStackTrace();
                                    return null;
                                }
                            })
                            .filter(items -> items != null)
                            .flatMap(List::stream)
                            .toList();

                        dto.setDonationItems(itemDTOs);
                    } catch (Exception e) {
                        e.printStackTrace(); // Log the error and provide fallback
                        dto.setDonationItems(new ArrayList<>());
                    }

                    return dto;
                })
                .toList();
        
        Map<String, Object> response = new HashMap<>();
        response.put("donations", donationDTOs);
        response.put("totalItems", totalDonations);
        response.put("currentPage", page);
        response.put("totalPages", (int) Math.ceil((double) totalDonations / size));
        
        return response;
    }
} 