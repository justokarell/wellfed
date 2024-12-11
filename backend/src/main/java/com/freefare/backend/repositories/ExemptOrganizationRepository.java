package com.freefare.backend.repositories;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExemptOrganizationRepository extends JpaRepository<ExemptOrganizationEntity, Long> {
    // Custom query methods can be added here
}
