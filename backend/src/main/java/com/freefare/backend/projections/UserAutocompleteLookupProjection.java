package com.freefare.backend.projections;

public interface UserAutocompleteLookupProjection {
    String getEin();
    String getName();
    String getAddress(); // Combines Street + City + State + Zip
}
