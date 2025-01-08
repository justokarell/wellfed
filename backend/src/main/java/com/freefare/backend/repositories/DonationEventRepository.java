package com.freefare.backend.repositories;

import com.freefare.backend.entities.DonationEventEntity;
import com.freefare.backend.projections.DonationHistoryResponseProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DonationEventRepository extends JpaRepository<DonationEventEntity, Long> {
    List<DonationHistoryResponseProjection> findByUserIdOrderByDonationDateDesc(Long userId);
} 