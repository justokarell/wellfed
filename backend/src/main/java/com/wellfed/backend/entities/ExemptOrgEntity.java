package com.wellfed.backend.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Data;
import org.locationtech.jts.geom.Point;

import java.time.LocalDate;

@Entity
@Table(name = "exempt_organizations")
@Data
public class ExemptOrgEntity extends AbstractEntity {

    @Column(nullable = false)
    private String ein;

    @Column(nullable = false)
    private String name;

    @Column
    private String ico;

    @Column(nullable = false)
    private String street;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(nullable = false)
    private String zip;

    @Column
    private String groupExemptionNumber;

    @Column
    private String subsection;

    @Column
    private String affiliation;

    @Column
    private String classification;

    @Column
    private LocalDate ruling;

    @Column
    private String deductibility;

    @Column
    private String foundation;

    @Column
    private String activity;

    @Column
    private String organization;

    @Column
    private String status;

    @Column
    private String taxPeriod;

    @Column
    private String assetCd;

    @Column
    private String incomeCd;

    @Column
    private String filingReqCd;

    @Column
    private String pfFilingReqCd;

    @Column
    private String acctPd;

    @Column
    private String assetAmt;

    @Column
    private String incomeAmt;

    @Column
    private String revenueAmt;

    @Column
    private String nteeCd;

    @Column
    private String sortName;

    @Column
    private String censusBureauFormattedAddress;

    @Column
    private Point coordinates;

    @Column
    private boolean isWellFedUser;

    @Column
    private boolean currentlyAcceptingDonations;

    @Column
    private String donationInstructions;

    @Column
    private String availabilityInfo;

    @Column
    private boolean isPostOffice;

}
