package com.freefare.backend.repositories;

import com.freefare.backend.entities.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long> {
    UserEntity findByFirebaseUid(String firebaseUid);
    UserEntity findByEmail(String email);
    boolean existsByFirebaseUid(String firebaseUid);
} 