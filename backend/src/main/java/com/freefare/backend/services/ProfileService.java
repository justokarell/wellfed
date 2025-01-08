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
            // 1. Get user
            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

            // 2. Extract extIds and create a map for quick lookup
            Map<String, UpdateInventoryRequestDTO> updateMap = updateRequest.stream()
                .collect(Collectors.toMap(
                    UpdateInventoryRequestDTO::getExtId,
                    item -> item
                ));

            // 3. Fetch all items in a single query
            List<InventoryItemEntity> existingItems = inventoryItemRepository.findAllByExtIdIn(
                new ArrayList<>(updateMap.keySet())
            );

            // 4. Update only changed items
            List<InventoryItemEntity> itemsToUpdate = existingItems.stream()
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

            // 5. Batch update in a single transaction
            if (!itemsToUpdate.isEmpty()) {
                inventoryItemRepository.saveAll(itemsToUpdate);
            }
        } catch (NumberFormatException e) {
            throw new CustomIllegalArgumentException("Invalid cost format provided");
        }
    }
} 