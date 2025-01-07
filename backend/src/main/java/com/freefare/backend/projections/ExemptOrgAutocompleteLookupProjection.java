package com.freefare.backend.projections;

public interface ExemptOrgAutocompleteLookupProjection {
    String getEin();
    String getName();
    String getAddress(); // Maps to `Census Bureau Formatted Address AS address`
}
