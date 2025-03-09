package com.wellfed.backend.repositories;

import com.wellfed.backend.entities.DonationEventEntity;
import com.wellfed.backend.projections.DonationHistoryResponseProjection;
import com.wellfed.backend.projections.DonationStatsProjection;
import com.wellfed.backend.projections.ReceiptProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DonationEventRepository extends JpaRepository<DonationEventEntity, Long> {
    @Query(value = """
           SELECT
               de.ext_id as extId,
               de.donation_date as donationDate,
               eo.name as exemptOrgName,
               eo.ein as ein,
               de.total_value as totalValue,
               de.verification_status as verificationStatus,
               json_agg(
                         json_build_object(
                             'itemName', di.item_name,
                             'quantity', di.quantity,
                             'unitCostAtDonation', di.unit_cost_at_donation
                         ) ORDER BY di.item_name
                     ) AS donationItems
           FROM donation_events de
                    JOIN exempt_organizations eo ON de.exempt_org_id = eo.id
                    JOIN donation_items di ON de.id = di.donation_event_id
           WHERE de.user_id = :userId
           GROUP BY de.id, de.ext_id, de.donation_date, eo.name, eo.ein, de.total_value, de.verification_status
           ORDER BY de.donation_date DESC
           LIMIT :limit OFFSET :offset;
        """, nativeQuery = true)
    List<DonationHistoryResponseProjection> findByUserIdWithItemsPaginated(
        @Param("userId") Long userId,
        @Param("limit") int limit,
        @Param("offset") int offset
    );

    @Query(value = """
           SELECT
               COUNT(de.id) as totalDonations,
               COUNT(DISTINCT de.exempt_org_id) as uniqueOrganizations,
               SUM(de.total_value) as totalValue
           FROM donation_events de
           WHERE de.user_id = :userId
           """, nativeQuery = true)
    DonationStatsProjection getDonationStats(@Param("userId") Long userId);

    @Query(value = """
           SELECT
                   de.ext_id as extId,
               de.donation_date as donationDate,
               eo.name as exemptOrgName,
               eo.ein as ein,
                   de.total_value as totalValue,
               de.verification_status as verificationStatus,
                   de.signed_receipt_url as signedReceiptUrl,
               json_agg(
                         json_build_object(
                             'itemName', di.item_name,
                             'quantity', di.quantity,
                             'unitCostAtDonation', di.unit_cost_at_donation
                         ) ORDER BY di.item_name
                     ) AS donationItems
           FROM donation_events de
                    JOIN exempt_organizations eo ON de.exempt_org_id = eo.id
                    JOIN donation_items di ON de.id = di.donation_event_id
               WHERE (:isRecipient = false AND de.user_id = :userId) OR (:isRecipient = true AND de.recipient_user_id = :userId)
           AND (:startDate IS NULL OR 
                de.donation_date >= CAST(:startDate AS timestamp with time zone) AT TIME ZONE :timezone)
           AND (:endDate IS NULL OR 
                de.donation_date < CAST(:endDate AS timestamp with time zone) AT TIME ZONE 'UTC' AT TIME ZONE :timezone + INTERVAL '1 day')
           GROUP BY de.id, de.donation_date, eo.name, eo.ein, de.total_value, de.verification_status, de.signed_receipt_url, de.ext_id
           ORDER BY de.donation_date DESC
        """, nativeQuery = true)
    List<DonationHistoryResponseProjection> findAllDonationReceiptsByDateRange(
        @Param("userId") Long userId,
        @Param("isRecipient") boolean isRecipient,
        @Param("startDate") String startDate,
        @Param("endDate") String endDate,
        @Param("timezone") String timezone
    );

    @Query("SELECT de FROM DonationEventEntity de " +
           "LEFT JOIN FETCH de.donationItems " +
           "LEFT JOIN FETCH de.exemptOrg " +
           "WHERE de.extId IN :extIds")
    List<DonationEventEntity> findAllByExtIdIn(@Param("extIds") List<String> extIds);

    @Query(value = """
        SELECT
            de.ext_id as extId,
            de.donation_date as donationDate,
            u.display_name as donorName,
            de.total_value as totalValue,
            de.receipt_form_url as receiptUrl,
            de.receipt_token as receiptToken
        FROM donation_events de
        JOIN users u ON de.user_id = u.id
        JOIN users recipient ON de.recipient_user_id = recipient.id
        WHERE recipient.firebase_uid = :firebaseUid
        AND de.verification_status IN ('PENDING_EMAIL', 'PENDING_NONPROFIT')
        ORDER BY de.donation_date DESC
        LIMIT :limit OFFSET :offset
        """, nativeQuery = true)
    List<ReceiptProjection> findPendingReceiptsByRecipientFirebaseUidPaginated(
        @Param("firebaseUid") String firebaseUid,
        @Param("limit") int limit,
        @Param("offset") int offset
    );

    @Query(value = """
        SELECT
            de.ext_id as extId,
            de.donation_date as donationDate,
            u.display_name as donorName,
            de.total_value as totalValue,
            de.signed_receipt_url as receiptUrl,
            de.receipt_token as receiptToken
        FROM donation_events de
        JOIN users u ON de.user_id = u.id
        JOIN users recipient ON de.recipient_user_id = recipient.id
        WHERE recipient.firebase_uid = :firebaseUid
        AND de.verification_status NOT IN('PENDING_EMAIL', 'PENDING_NONPROFIT')
        ORDER BY de.donation_date DESC
        LIMIT :limit OFFSET :offset
        """, nativeQuery = true)
    List<ReceiptProjection> findCompletedReceiptsByRecipientFirebaseUidPaginated(
            @Param("firebaseUid") String firebaseUid,
            @Param("limit") int limit,
            @Param("offset") int offset
    );

    @Query(value = """
        SELECT COUNT(de.id)
        FROM donation_events de
        JOIN users recipient ON de.recipient_user_id = recipient.id
        WHERE recipient.firebase_uid = :firebaseUid
        AND de.verification_status = 'PENDING'
        """, nativeQuery = true)
    Long countPendingReceiptsByRecipientFirebaseUid(@Param("firebaseUid") String firebaseUid);

    @Query(value = """
        SELECT COUNT(de.id)
        FROM donation_events de
        JOIN users recipient ON de.recipient_user_id = recipient.id
        WHERE recipient.firebase_uid = :firebaseUid
        AND de.verification_status != 'PENDING'
        """, nativeQuery = true)
    Long countCompletedReceiptsByRecipientFirebaseUid(@Param("firebaseUid") String firebaseUid);

    Optional<DonationEventEntity> findByReceiptToken(@Param("receiptToken") String receiptToken);
} 