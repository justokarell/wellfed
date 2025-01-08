package com.freefare.backend.dtosFromFrontend;

import lombok.Data;

@Data
public class UpdateInventoryRequestDTO {
    private String extId;
    private String name;
    private String cost;
} 