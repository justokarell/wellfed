package com.freefare.backend.repositories;

import com.freefare.backend.entities.InventoryItemEntity;
import com.freefare.backend.projections.InventoryItemsResponseProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InventoryItemRepository extends JpaRepository<InventoryItemEntity, Long> {
    List<InventoryItemsResponseProjection> findByUserId(Long userId);
} 