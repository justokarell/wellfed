package com.freefare.backend.repositories;

import com.freefare.backend.entities.DonationEventEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DonationEventRepository extends JpaRepository<DonationEventEntity, Long> {
} 