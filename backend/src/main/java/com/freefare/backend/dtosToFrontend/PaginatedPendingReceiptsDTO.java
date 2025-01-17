package com.freefare.backend.dtosToFrontend;

import lombok.Data;
import java.util.List;

@Data
public class PaginatedPendingReceiptsDTO {
    private List<PendingReceiptDTO> receipts;
    private int currentPage;
    private int totalPages;
    private long totalElements;
} 