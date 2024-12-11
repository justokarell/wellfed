package com.freefare.backend.repositories;

import com.freefare.backend.entities.ExemptOrganization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExemptOrganizationRepository extends JpaRepository<ExemptOrganization, Long> {
    // Custom query methods can be added here
}
