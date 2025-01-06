package com.freefare.backend.dtosToFrontend;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ExemptOrgFrontEndSingleDTO {
    private String ein;
    private String name;
    private String address;
    private String nteeCdDescription;
    private Double longitude;
    private Double latitude;
    }
