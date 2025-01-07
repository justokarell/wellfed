package com.freefare.backend.services;

import com.freefare.backend.projections.InventoryItemsResponseProjection;
import com.freefare.backend.repositories.UserRepository;
import com.freefare.backend.repositories.InventoryItemRepository;
import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.entities.InventoryItemEntity;
import com.freefare.backend.exceptions.UserNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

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
} 