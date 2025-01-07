package com.freefare.backend.dtosToFrontend;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ExemptOrgAutocompleteLookupDTO {
    private String ein;
    private String name;
    private String address;
}
