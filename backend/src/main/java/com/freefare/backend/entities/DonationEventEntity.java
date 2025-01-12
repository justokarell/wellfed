package com.freefare.backend.entities;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import lombok.Data;
import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Set;
import com.freefare.backend.enums.DonationVerificationStatus;

@Entity
@Table(name = "donation_events")
@Data
public class DonationEventEntity extends AbstractEntity {

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private UserEntity user;

    @Column(nullable = false, columnDefinition = "TIMESTAMP WITH TIME ZONE")
    @Temporal(TemporalType.TIMESTAMP)
    private ZonedDateTime donationDate;

    @ManyToOne
    @JoinColumn(name = "exempt_org_id", nullable = false)
    private ExemptOrgEntity exemptOrg;

    @Column(precision = 10, scale = 2) // TotalValue Max: 99,999,999.99
    private BigDecimal totalValue;

    @OneToMany(mappedBy = "donationEvent" ,cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DonationItemEntity> donationItems;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DonationVerificationStatus verificationStatus;

    @Column(name = "pdf_path")
    private String pdfPath;
}