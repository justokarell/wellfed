package com.freefare.backend.dtosFrontend;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class ExemptOrganizationEntityFrontEndDTO {
    private String ein;
    private String name;
    private String address;
    private String nteeCdDescription;
    private List<Double> coordinates;
    }
