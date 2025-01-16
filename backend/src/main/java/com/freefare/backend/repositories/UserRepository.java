package com.freefare.backend.repositories;

import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.enums.BusinessStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long> {
    Optional<UserEntity> findByFirebaseUid(String firebaseUid);
    boolean existsByFirebaseUid(String firebaseUid);

    @Query("SELECT u.businessStatus FROM UserEntity u WHERE u.firebaseUid = :firebaseUid")
    Optional<BusinessStatus> findBusinessStatusByFirebaseUid(String firebaseUid);

    @Query("SELECT u FROM UserEntity u WHERE u.businessStatus = 'NON_PROFIT_VERIFIED'")
    List<UserEntity> findVerifiedNonProfits();
} 