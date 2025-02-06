package com.wellfed.backend.dtosFromFrontend;

import com.wellfed.backend.dtosToFrontend.DonationHistoryResponseDTO;
import lombok.Data;

import java.util.List;

@Data
    public class DonationReceiptRequestDTO {
    private List<DonationHistoryResponseDTO> donations;
    private String donorEmail;
    private String recipientEmail;
    private String recipientEin;
    private String timezone;
    private String donationInstructions;
}