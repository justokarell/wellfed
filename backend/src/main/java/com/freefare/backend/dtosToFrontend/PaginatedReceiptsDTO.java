package com.freefare.backend.dtosToFrontend;

import lombok.Data;
import java.util.List;

@Data
public class PaginatedReceiptsDTO {
    private List<ReceiptDTO> receipts;
    private int currentPage;
    private int totalPages;
    private long totalElements;
} 