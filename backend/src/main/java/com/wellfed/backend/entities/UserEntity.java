package com.wellfed.backend.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.wellfed.backend.enums.BusinessStatus;
import com.wellfed.backend.enums.StripeSubscriptionStatus;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Data;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.locationtech.jts.geom.Point;

import java.util.Set;

@Entity
@Table(name = "users")
@Data
public class UserEntity extends AbstractEntity {

    @Column(nullable = false, unique = true)
    private String firebaseUid;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String displayName;

    @Column(nullable = false)
    private boolean emailVerified;

    @Column(nullable = false)
    private String street;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(nullable = false)
    private String zip;

    @JsonIgnore //Can't be directly serialized by Jackson. Causes an infinite recursion issue
    private Point coordinates;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<InventoryItemEntity> inventoryItems;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<DonationEventEntity> donationEvents;

    private String ein;  // null for for-profit users

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BusinessStatus businessStatus = BusinessStatus.FOR_PROFIT;

    @Column(columnDefinition = "jsonb")
    @JdbcTypeCode(SqlTypes.JSON)
    private Set<String> nonProfitCcEmails;

    private String stripePaymentId;

    private String stripeCustomerId;

    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StripeSubscriptionStatus stripeSubscriptionStatus = StripeSubscriptionStatus.NOT_SUBSCRIBED;
}