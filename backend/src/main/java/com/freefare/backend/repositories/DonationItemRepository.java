package com.freefare.backend.repositories;

import com.freefare.backend.entities.DonationItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DonationItemRepository extends JpaRepository<DonationItemEntity, Long> {
} 