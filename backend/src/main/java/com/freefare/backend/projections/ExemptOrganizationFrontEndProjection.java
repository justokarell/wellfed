package com.freefare.backend.projections;

public interface ExemptOrganizationFrontEndProjection {
    String getEin();
    String getName();
    String getAddress(); // Maps to `Census Bureau Formatted Address AS address`
    String getNteeCd();
    String getCoordinates(); // WKT string returned by ST_AsText
}
