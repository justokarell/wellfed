package com.freefare.backend.dtosFromFrontend;

import lombok.Data;

import java.util.List;

@Data
public class DonationRequestDTO {
    private String state;
    private String donationLocationExtId;
    private List<DonationRequestLineItemDTO> lineItems;

} 