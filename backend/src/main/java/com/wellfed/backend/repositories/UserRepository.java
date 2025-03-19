package com.wellfed.backend.repositories;

import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.enums.BusinessStatus;
import com.wellfed.backend.projections.UserAutocompleteLookupProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long> {
    Optional<UserEntity> findByFirebaseUid(String firebaseUid);

    boolean existsByEin(String ein);

    boolean existsByFirebaseUid(String firebaseUid);

    Optional<UserEntity> findByEmail(String email);

    Optional<UserEntity> findByStripePaymentId(String stripePaymentId);

    Optional<UserEntity> findByStripeCustomerId(String stripeCustomerId);

    @Query("SELECT u.businessStatus FROM UserEntity u WHERE u.firebaseUid = :firebaseUid")
    Optional<BusinessStatus> findBusinessStatusByFirebaseUid(String firebaseUid);

    @Query("SELECT u FROM UserEntity u WHERE u.ein = :ein and u.businessStatus = 'NON_PROFIT_VERIFIED'")
    Optional<UserEntity> findByEinNonProfitVerified(@Param("ein") String ein);

    @Query(value = """
            SELECT u.ein AS ein,
                   u.display_name AS name,
                   CONCAT(u.street, ', ', u.city, ', ', u.state, ' ', u.zip) AS address
            FROM users u
            WHERE u.ein LIKE (:ein)
            and u.business_status = 'NON_PROFIT_VERIFIED'
            LIMIT 10
            """, nativeQuery = true)
    List<UserAutocompleteLookupProjection> findByEinStartsWith(@Param("ein") String ein);

    @Query("""
        SELECT u FROM UserEntity u
        WHERE u.firebaseUid = :firebaseUid
        OR (:ein IS NOT NULL AND u.ein = :ein AND u.businessStatus = 'NON_PROFIT_VERIFIED')
    """)
    List<UserEntity> findDonorAndRecipient(
        @Param("firebaseUid") String firebaseUid, 
        @Param("ein") String ein
    );
} 