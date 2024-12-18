package com.freefare.backend.repositories;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import java.util.List;

@Repository
public interface ExemptOrganizationRepository extends JpaRepository<ExemptOrganizationEntity, Long> {

    @Query("SELECT e FROM ExemptOrganizationEntity e WHERE e.latitude IS NOT NULL AND e.longitude IS NOT NULL AND e.deductibility = '1'")
    List<ExemptOrganizationEntity> findAllWithValidCoordinatesAndDeductibility();
}
