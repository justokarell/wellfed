package com.freefare.backend.services;

import com.freefare.backend.dtosFromFrontend.UpdateInventoryRequestDTO;
import com.freefare.backend.exceptions.CustomIllegalArgumentException;
import com.freefare.backend.projections.InventoryItemsResponseProjection;
import com.freefare.backend.repositories.UserRepository;
import com.freefare.backend.repositories.InventoryItemRepository;
import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.entities.InventoryItemEntity;
import com.freefare.backend.exceptions.UserNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.ArrayList;
import java.math.BigDecimal;
import java.util.Set;

@Service
public class ProfileService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private InventoryItemRepository inventoryItemRepository;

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
            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

            // Get all current items extIds from projections
            Set<String> currentExtIds = inventoryItemRepository.findByUserId(user.getId())
                .stream()
                .map(InventoryItemsResponseProjection::getExtId)
                .collect(Collectors.toSet());

            // Find extIds to delete (items in DB but not in update request)
            Set<String> updatedExtIds = updateRequest.stream()
                .map(UpdateInventoryRequestDTO::getExtId)
                .filter(extId -> !extId.startsWith("temp-"))
                .collect(Collectors.toSet());

            Set<String> extIdsToDelete = currentExtIds.stream()
                .filter(extId -> !updatedExtIds.contains(extId))
                .collect(Collectors.toSet());

            // Delete removed items using their extIds
            if (!extIdsToDelete.isEmpty()) {
                inventoryItemRepository.deleteAllByExtIdIn(extIdsToDelete);
            }

            // 2. Separate new items from updates
            List<UpdateInventoryRequestDTO> newItems = updateRequest.stream()
                .filter(item -> item.getExtId().startsWith("temp-"))
                .collect(Collectors.toList());

            List<UpdateInventoryRequestDTO> existingItems = updateRequest.stream()
                .filter(item -> !item.getExtId().startsWith("temp-"))
                .collect(Collectors.toList());

            // 3. Handle existing items
            if (!existingItems.isEmpty()) {
                Map<String, UpdateInventoryRequestDTO> updateMap = existingItems.stream()
                    .collect(Collectors.toMap(
                        UpdateInventoryRequestDTO::getExtId,
                        item -> item
                    ));

                List<InventoryItemEntity> itemsToUpdate = inventoryItemRepository
                    .findAllByExtIdIn(new ArrayList<>(updateMap.keySet()))
                    .stream()
                    .filter(item -> {
                        UpdateInventoryRequestDTO update = updateMap.get(item.getExtId());
                        return !item.getName().equals(update.getName()) || 
                               !item.getCost().equals(new BigDecimal(update.getCost()));
                    })
                    .peek(item -> {
                        UpdateInventoryRequestDTO update = updateMap.get(item.getExtId());
                        item.setName(update.getName());
                        item.setCost(new BigDecimal(update.getCost()));
                    })
                    .collect(Collectors.toList());

                if (!itemsToUpdate.isEmpty()) {
                    inventoryItemRepository.saveAll(itemsToUpdate);
                }
            }

            // 4. Handle new items
            if (!newItems.isEmpty()) {
                List<InventoryItemEntity> newEntities = newItems.stream()
                    .map(item -> {
                        InventoryItemEntity newItem = new InventoryItemEntity();
                        newItem.setUser(user);
                        newItem.setName(item.getName());
                        newItem.setCost(new BigDecimal(item.getCost()));
                        return newItem;
                    })
                    .collect(Collectors.toList());

                inventoryItemRepository.saveAll(newEntities);
            }
        } catch (NumberFormatException e) {
            throw new CustomIllegalArgumentException("Invalid cost format provided");
        }
    }
} 