package com.freefare.backend.repositories;

import com.freefare.backend.entities.InventoryItemEntity;
import com.freefare.backend.projections.InventoryItemsResponseProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Collection;

@Repository
public interface InventoryItemRepository extends JpaRepository<InventoryItemEntity, Long> {
    List<InventoryItemsResponseProjection> findByUserId(Long userId);
    List<InventoryItemEntity> findAllByExtIdIn(Collection<String> extIds);
    void deleteAllByExtIdIn(Collection<String> extIds);
} 