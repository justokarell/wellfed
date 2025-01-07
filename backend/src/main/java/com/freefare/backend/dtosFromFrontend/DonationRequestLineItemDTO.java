package com.freefare.backend.dtosFromFrontend;

import lombok.Data;

@Data
public class DonationRequestLineItemDTO {
    private String itemName;
    private String quantity;
    private String unitCost;
} 