package com.wellfed.backend.dtosFromFrontend;

import lombok.Data;

import java.util.Set;

@Data
public class NonProfitProfileOverviewUpdateDTO {
    private Set<String> ccList;
    private String donationInstructions;
    private boolean currentlyAcceptingDonations;
}
