package com.freefare.backend.dtosToFrontend;

import com.freefare.backend.dtos.BoundingBoxDTO;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class ExemptOrgFrontEndResponseDTO {
    private List<ExemptOrgFrontEndSingleDTO> organizations;
    private BoundingBoxDTO boundingBox;
    private List<Double> userCoordinates;  // [longitude, latitude]

    // Constructor for bounds endpoint (no user coordinates)
    public ExemptOrgFrontEndResponseDTO(List<ExemptOrgFrontEndSingleDTO> organizations) {
        this.organizations = organizations;
        this.boundingBox = null;
        this.userCoordinates = null;
    }
}

