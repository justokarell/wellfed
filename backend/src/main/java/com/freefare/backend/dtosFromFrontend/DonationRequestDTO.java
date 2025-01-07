package com.freefare.backend.dtosFromFrontend;

import lombok.Data;

import java.util.List;

@Data
public class DonationRequestDTO {
    private String firebaseUid;
    private String ein;
    private String timeZone;
    private List<DonationRequestLineItemDTO> lineItems;

} 