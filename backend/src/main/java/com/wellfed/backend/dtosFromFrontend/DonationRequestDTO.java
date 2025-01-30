package com.wellfed.backend.dtosFromFrontend;

import lombok.Data;

import java.util.List;

@Data
public class DonationRequestDTO {
    private String ein;
    private String timeZone;
    private List<DonationRequestLineItemDTO> lineItems;
} 