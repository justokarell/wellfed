package com.wellfed.backend.projections;

public interface ExemptOrgFrontEndSingleProjection {
    String getEin();
    String getName();
    String getAddress(); // Maps to `Census Bureau Formatted Address AS address`
    String getNteeCd();
    Double getLongitude(); // WKT string returned by ST_AsText
    Double getLatitude();
    Boolean getIsWellfedUser();
    Boolean getCurrentlyAcceptingDonations();
    String getDonationInstructions();
    String getAvailabilityInfo();

}
