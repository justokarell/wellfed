package com.freefare.backend.dtosFrontend;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class ExemptOrgFrontEndResponseDTO {
    private List<ExemptOrgFrontEndSingleDTO> organizations;
    private List<Double> centroid;
} 