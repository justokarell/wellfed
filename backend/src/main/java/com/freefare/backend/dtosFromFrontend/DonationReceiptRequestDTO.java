package com.freefare.backend.dtosFromFrontend;

import com.freefare.backend.dtosToFrontend.DonationHistoryResponseDTO;
import lombok.Data;

import java.util.List;

@Data
public class DonationReceiptRequestDTO {
    private List<DonationHistoryResponseDTO> donations;
    private String donorEmail;
    private String recipientEmail;
    private String recipientExtId;
}