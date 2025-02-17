package com.wellfed.backend.dtosToFrontend;

import lombok.Data;

import java.util.HashSet;
import java.util.Set;

@Data
public class NonProfitProfileOverviewResponseDTO {
    private Set<String> ccList = new HashSet<>();
    private String donationInstructions;
    private boolean currentlyAcceptingDonations;
}
