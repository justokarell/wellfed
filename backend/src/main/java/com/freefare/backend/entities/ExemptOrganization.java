package com.freefare.backend.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.Date;

@Entity
@Table(name = "exempt_organizations")
public class ExemptOrganization extends AbstractEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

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
    private Date ruling;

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

    // Getters and setters
}
