package com.freefare.backend.dtosToFrontend;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class DonationItemResponseDTO {
    private String itemName;
    private Integer quantity;
    private BigDecimal unitCostAtDonation;
}
