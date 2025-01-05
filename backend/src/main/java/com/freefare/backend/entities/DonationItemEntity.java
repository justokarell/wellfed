package com.freefare.backend.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "donation_items")
@Data
public class DonationItemEntity extends AbstractEntity {

    @ManyToOne
    @JoinColumn(name = "donation_event_id", nullable = false)
    private DonationEventEntity donationEvent;

    @Column(nullable = false)
    private String itemName;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 9, scale = 2) // Single item max: 9,999,999.99
    private BigDecimal unitCostAtDonation;
} 