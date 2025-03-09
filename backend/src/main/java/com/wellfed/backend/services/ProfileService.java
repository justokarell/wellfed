package com.wellfed.backend.services;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wellfed.backend.dtosFromFrontend.NonProfitProfileOverviewUpdateDTO;
import com.wellfed.backend.dtosFromFrontend.UpdateInventoryRequestDTO;
import com.wellfed.backend.dtosToFrontend.NonProfitProfileOverviewResponseDTO;
import com.wellfed.backend.entities.ExemptOrgEntity;
import com.wellfed.backend.enums.BusinessStatus;
import com.wellfed.backend.enums.DonationVerificationStatus;
import com.wellfed.backend.exceptions.CustomIllegalArgumentException;
import com.wellfed.backend.exceptions.CustomRuntimeException;
import com.wellfed.backend.projections.InventoryItemsResponseProjection;
import com.wellfed.backend.repositories.DonationEventRepository;
import com.wellfed.backend.repositories.ExemptOrgRepository;
import com.wellfed.backend.repositories.UserRepository;
import com.wellfed.backend.repositories.InventoryItemRepository;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.entities.InventoryItemEntity;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.projections.DonationHistoryResponseProjection;
import com.wellfed.backend.dtosToFrontend.DonationHistoryResponseDTO;
import com.wellfed.backend.dtosToFrontend.DonationItemResponseDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.ArrayList;
import java.math.BigDecimal;
import java.util.Set;
import java.util.HashSet;
import java.util.HashMap;
import java.util.Objects;

import com.wellfed.backend.projections.DonationStatsProjection;

import java.nio.charset.StandardCharsets;
import java.io.ByteArrayOutputStream;
import java.util.zip.ZipOutputStream;
import java.util.zip.ZipEntry;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.apache.commons.lang3.StringUtils;

@Service
public class ProfileService {

    private static final Logger log = LoggerFactory.getLogger(ProfileService.class);

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private InventoryItemRepository inventoryItemRepository;

    @Autowired
    private DonationEventRepository donationEventRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private ExemptOrgRepository exemptOrgRepository;

    @Autowired
    private AWSService awsService;

    public List<InventoryItemsResponseProjection> getInventoryItemsEntryPoint(String firebaseUid) {
        return getInventoryItems(firebaseUid);
    }

    private List<InventoryItemsResponseProjection> getInventoryItems(String firebaseUid) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        return inventoryItemRepository.findByUserId(user.getId());
    }

    @Transactional
    public void updateInventoryEntryPoint(String firebaseUid, List<UpdateInventoryRequestDTO> updateRequest) {
        updateInventory(firebaseUid, updateRequest);
    }


    private void updateInventory(String firebaseUid, List<UpdateInventoryRequestDTO> updateRequest) {
        try {
            // Validate all items first
            for (UpdateInventoryRequestDTO item : updateRequest) {
                if (item.getName() == null || item.getName().trim().isEmpty()) {
                    throw new CustomIllegalArgumentException("Item name cannot be empty");
                }
                try {
                    BigDecimal cost = new BigDecimal(item.getCost());
                    if (cost.compareTo(BigDecimal.ZERO) < 0) {
                        throw new CustomIllegalArgumentException("Item cost cannot be negative");
                    }
                } catch (NumberFormatException e) {
                    throw new CustomIllegalArgumentException("Invalid cost format provided");
                }
            }

            UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                    .orElseThrow(() -> new UserNotFoundException("User not found"));

            // Single query to get current items with their extIds
            Map<String, InventoryItemEntity> currentItems = inventoryItemRepository
                    .findAllByUserId(user.getId())
                    .stream()
                    .collect(Collectors.toMap(
                            InventoryItemEntity::getExtId,
                            item -> item
                    ));

            // Prepare batch operations
            List<InventoryItemEntity> itemsToSave = new ArrayList<>();
            Set<String> processedExtIds = new HashSet<>();

            // Process all items in a single pass
            for (UpdateInventoryRequestDTO item : updateRequest) {
                if (item.getExtId().startsWith("temp-")) {
                    // New item
                    InventoryItemEntity newItem = new InventoryItemEntity();
                    newItem.setUser(user);
                    newItem.setName(item.getName());
                    newItem.setCost(new BigDecimal(item.getCost()));
                    itemsToSave.add(newItem);
                } else {
                    InventoryItemEntity existingItem = currentItems.get(item.getExtId());
                    if (existingItem == null) continue;

                    BigDecimal newCost = new BigDecimal(item.getCost());
                    boolean needsUpdate = !existingItem.getName().equals(item.getName()) ||
                            !existingItem.getCost().equals(newCost);

                    if (needsUpdate) {
                        existingItem.setName(item.getName());
                        existingItem.setCost(newCost);
                        itemsToSave.add(existingItem);
                    }
                }
                processedExtIds.add(item.getExtId());
            }

            // Delete items not in the update request
            Set<String> itemsToDelete = currentItems.keySet()
                    .stream()
                    .filter(extId -> !processedExtIds.contains(extId))
                    .collect(Collectors.toSet());

            if (!itemsToDelete.isEmpty()) {
                inventoryItemRepository.deleteAllByExtIdIn(itemsToDelete);
            }

            // Save all updates and new items in one batch
            if (!itemsToSave.isEmpty()) {
                inventoryItemRepository.saveAll(itemsToSave);
            }
        } catch (NumberFormatException e) {
            throw new CustomIllegalArgumentException("Invalid cost format provided");
        }
    }

    public Map<String, Object> getDonationHistoryEntryPoint(String firebaseUid, int page, int size) {
        return getDonationHistory(firebaseUid, page, size);
    }

    private Map<String, Object> getDonationHistory(String firebaseUid, int page, int size) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        List<DonationHistoryResponseProjection> donations =
                donationEventRepository.findByUserIdWithItemsPaginated(user.getId(), size, page * size);

        List<DonationHistoryResponseDTO> donationDTOs = donations.stream()
                .map(this::convertToDTO)
                .toList();

        DonationStatsProjection stats = donationEventRepository.getDonationStats(user.getId());

        Map<String, Object> response = new HashMap<>();
        response.put("donations", donationDTOs);
        response.put("totalItems", stats.getTotalDonations());
        response.put("uniqueOrganizations", stats.getUniqueOrganizations());
        response.put("currentPage", page);
        response.put("totalPages", (int) Math.ceil((double) stats.getTotalDonations() / size));
        response.put("totalValue", stats.getTotalValue());

        return response;
    }

    private DonationHistoryResponseDTO convertToDTO(DonationHistoryResponseProjection donation) {
        DonationHistoryResponseDTO dto = new DonationHistoryResponseDTO();
        dto.setExtId(donation.getExtId());
        dto.setDonationDate(donation.getDonationDate());
        dto.setExemptOrgName(donation.getExemptOrgName());
        dto.setEin(donation.getEin());
        dto.setTotalValue(donation.getTotalValue());
        dto.setDonationItems(extractDonationItems(donation));
        dto.setVerificationStatus(donation.getVerificationStatus());
        dto.setSignedReceiptUrl(donation.getSignedReceiptUrl());
        return dto;
    }

    private List<DonationItemResponseDTO> extractDonationItems(DonationHistoryResponseProjection donation) {
        try {
            return donation.getDonationItems().stream()
                    .map(this::parseJsonItems)
                    .filter(Objects::nonNull)
                    .flatMap(List::stream)
                    .toList();
        } catch (Exception e) {
            throw new CustomIllegalArgumentException("Error extracting donation items from donation history");
        }
    }

    private List<DonationItemResponseDTO> parseJsonItems(Object item) {
        try {
            String itemJson = item.toString();
            List<DonationItemResponseDTO> parsedItems = objectMapper.readValue(
                    itemJson,
                    new TypeReference<>() {
                    }
            );

            return parsedItems.stream()
                    .map(this::createDonationItemDTO)
                    .toList();
        } catch (Exception e) {
            throw new CustomIllegalArgumentException("Error parsing JSON Donation Items");
        }
    }

    private DonationItemResponseDTO createDonationItemDTO(DonationItemResponseDTO source) {
        DonationItemResponseDTO dto = new DonationItemResponseDTO();
        dto.setItemName(source.getItemName());
        dto.setQuantity(source.getQuantity());
        dto.setUnitCostAtDonation(source.getUnitCostAtDonation());
        return dto;
    }

    public byte[] getAllDonationHistoryExportedEntryPoint(String firebaseUid, String startDate, String endDate, String timezone) {
        return getAllDonationHistoryExported(firebaseUid, startDate, endDate, timezone);
    }

    private byte[] getAllDonationHistoryExported(String firebaseUid, String startDate, String endDate, String timezone) {
        List<DonationHistoryResponseProjection> donationHistoryResponseProjections;

        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        // Default to false - for FOR_PROFIT users who donate (user_id lookup)
        boolean isRecipient = false;

        // Check user's business status to determine how to query donations
        if (user.getBusinessStatus() == BusinessStatus.NON_PROFIT_UNVERIFIED) {
            throw new CustomRuntimeException("Non-Profit user is unverified. Please verify before exporting data");
        } else if (user.getBusinessStatus() == BusinessStatus.NON_PROFIT_VERIFIED) {
            isRecipient = true;
        }

        // Query donations based on user type (donor or recipient) and date range
        // The repository method uses a conditional WHERE clause to check either user_id or recipient_user_id
        // depending on the value of isRecipient
        donationHistoryResponseProjections = donationEventRepository.findAllDonationReceiptsByDateRange(
                user.getId(), isRecipient, startDate, endDate, timezone);

        List<DonationHistoryResponseDTO> donationDTOs = donationHistoryResponseProjections.stream()
                .map(this::convertToDTO)
                .toList();

        // Create ZIP output stream to package the export data
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(baos)) {
            // Add CSV file containing all donation history
            ZipEntry csvEntry = new ZipEntry("donation_history.csv");
            zos.putNextEntry(csvEntry);
            byte[] csvData = generateCsvContent(donationDTOs);
            zos.write(csvData);
            zos.closeEntry();

            // Add PDF receipts to the zip file (if available)
            generateZippedPdfContent(donationDTOs, zos);
        } catch (Exception e) {
            throw new CustomRuntimeException("Failed to create zip file: " + e.getMessage());
        }

        return baos.toByteArray();
    }

    private void generateZippedPdfContent(List<DonationHistoryResponseDTO> donationDtos, ZipOutputStream zos) throws Exception {
        // Create receipts directory entry
        zos.putNextEntry(new ZipEntry("signed_receipts/"));
        zos.closeEntry();

        // Filter donations that have signed receipt URLs
        List<DonationHistoryResponseDTO> donationsDtosWithReceipts = donationDtos.stream()
                .filter(donation -> StringUtils.isNotBlank(donation.getSignedReceiptUrl()))
                .toList();

        // If no receipts found, return early
        if (donationsDtosWithReceipts.isEmpty()) {
            return;
        }

        // Track created directories to avoid duplicates
        Set<String> createdDirs = new HashSet<>();

        // Add signed receipts to zip
        for (DonationHistoryResponseDTO donation : donationsDtosWithReceipts) {
            String signedReceiptUrl = donation.getSignedReceiptUrl();
            try {
                byte[] pdfContent = awsService.downloadFromS3(signedReceiptUrl);
                if (pdfContent != null) {
                    addPdfToZip(donation, pdfContent, zos, createdDirs);
                }
            } catch (Exception e) {
                // Log error but continue processing other receipts
                log.error("Failed to download receipt for donation {}: {}",
                        donation.getExtId(), e.getMessage());
            }
        }
    }

    private void addPdfToZip(
            DonationHistoryResponseDTO donation,
            byte[] pdfContent,
            ZipOutputStream zos,
            Set<String> createdDirs
    ) throws Exception {
        // Format the date for folder structure (YYYY-MM)
        String monthDir = donation.getDonationDate()
                .atZone(java.time.ZoneId.systemDefault())
                .format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM"));

        // Create month directory if it doesn't exist
        String monthPath = String.format("signed_receipts/%s/", monthDir);
        if (!createdDirs.contains(monthPath)) {
            zos.putNextEntry(new ZipEntry(monthPath));
            zos.closeEntry();
            createdDirs.add(monthPath);
        }

        // Format date for filename (YYYY-MM-DD_HH-MM-SS)
        String dateTime = donation.getDonationDate()
                .atZone(java.time.ZoneId.systemDefault())
                .format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd_HH-mm-ss"));

        // Sanitize organization name for filename (remove special chars)
        String safeOrgName = donation.getExemptOrgName()
                .replaceAll("[^a-zA-Z0-9]", "_")
                .replaceAll("_+", "_");

        // Create filename: OrgName_Date_Time_ExtId.pdf
        // Including the extId at the end ensures uniqueness
        String fileName = String.format("%s/%s_%s_%s.pdf",
                monthPath.substring(0, monthPath.length() - 1), // Remove trailing slash
                safeOrgName,
                dateTime,
                UUID.randomUUID().toString().substring(0, 8) // Use first 8 chars of extId for uniqueness
        );

        ZipEntry pdfEntry = new ZipEntry(fileName);
        zos.putNextEntry(pdfEntry);
        zos.write(pdfContent);
        zos.closeEntry();
    }

    private byte[] generateCsvContent(List<DonationHistoryResponseDTO> donationDTOs) {
        StringBuilder csv = new StringBuilder();
        csv.append("Description,Quantity,Total Estimated Value,Donee Organization,EIN,Date,Time,Verification Status\n");

        for (DonationHistoryResponseDTO donationDTO : donationDTOs) {
            String orgName = donationDTO.getExemptOrgName();
            String ein = donationDTO.getEin();
            // Format date as "Month DD, YYYY"
            String date = donationDTO.getDonationDate()
                    .atZone(java.time.ZoneId.systemDefault())
                    .format(java.time.format.DateTimeFormatter.ofPattern("MMMM dd, yyyy"));

            // Format time as "hh:mm a z" (e.g., "02:30 PM EDT")
            String time = donationDTO.getDonationDate()
                    .atZone(java.time.ZoneId.systemDefault())
                    .format(java.time.format.DateTimeFormatter.ofPattern("hh:mm a z"));

            DonationVerificationStatus verificationStatus = donationDTO.getVerificationStatus();

            for (DonationItemResponseDTO item : donationDTO.getDonationItems()) {
                csv.append(String.format("\"%s, unit cost of $%.2f\",",
                        item.getItemName(),
                        item.getUnitCostAtDonation().doubleValue()
                ));
                csv.append(String.format("%d,", item.getQuantity()));
                csv.append(String.format("$%.2f,",
                        item.getUnitCostAtDonation().multiply(BigDecimal.valueOf(item.getQuantity()))));
                csv.append(String.format("\"%s\",", orgName));
                csv.append(String.format("\"%s\",", ein));
                csv.append(String.format("\"%s\",", date));
                csv.append(String.format("\"%s\",", time));
                csv.append(String.format("\"%s\"\n", verificationStatus));
            }
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional
    public void updateNonprofitOverviewPageDetailsEntryPoint(String firebaseUid, NonProfitProfileOverviewUpdateDTO nonProfitProfileOverviewUpdateDTO) {
        updateNonprofitOverviewPageDetails(firebaseUid, nonProfitProfileOverviewUpdateDTO);
    }

    private void updateNonprofitOverviewPageDetails(String firebaseUid, NonProfitProfileOverviewUpdateDTO nonProfitProfileOverviewUpdateDTO) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        if (user.getBusinessStatus() != BusinessStatus.NON_PROFIT_VERIFIED) {
            throw new CustomIllegalArgumentException("Only verified non-profits can update their CC list");
        }

        ExemptOrgEntity exemptOrgEntity = exemptOrgRepository.findByEin(user.getEin())
                .orElseThrow(() -> new CustomIllegalArgumentException("Exempt org not found with User's EIN"));

        Set<String> ccEmails = nonProfitProfileOverviewUpdateDTO.getCcList();
        String donationInstructions = nonProfitProfileOverviewUpdateDTO.getDonationInstructions();

        if (ccEmails.size() > 6) {
            throw new CustomIllegalArgumentException("Maximum 6 CC emails allowed");
        }

        // Validate each email
        if (!ccEmails.isEmpty()) {
            for (String ccEmail : ccEmails) {
                if (!emailService.isValidEmail(ccEmail)) {
                    throw new CustomIllegalArgumentException("Invalid email address: " + ccEmail);
                }
            }
        }

        user.setNonProfitCcEmails(ccEmails);
        userRepository.save(user);

        exemptOrgEntity.setDonationInstructions(donationInstructions);
        exemptOrgEntity.setCurrentlyAcceptingDonations(nonProfitProfileOverviewUpdateDTO.isCurrentlyAcceptingDonations());
        exemptOrgRepository.save(exemptOrgEntity);

    }

    public NonProfitProfileOverviewResponseDTO getNonprofitOverviewPageDetailsEntryPoint(String firebaseUid) {
        return getNonprofitOverviewPageDetails(firebaseUid);
    }

    private NonProfitProfileOverviewResponseDTO getNonprofitOverviewPageDetails(String firebaseUid) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        if (user.getBusinessStatus() != BusinessStatus.NON_PROFIT_VERIFIED) {
            throw new CustomIllegalArgumentException("Only verified non-profits can access CC list");
        }

        ExemptOrgEntity exemptOrgEntity = exemptOrgRepository.findByEin(user.getEin())
                .orElseThrow(() -> new CustomIllegalArgumentException("Exempt org not found with User's EIN"));

        NonProfitProfileOverviewResponseDTO nonProfitProfileOverviewResponseDTO = new NonProfitProfileOverviewResponseDTO();

        nonProfitProfileOverviewResponseDTO.setCcList(user.getNonProfitCcEmails() != null ? user.getNonProfitCcEmails() : Set.of());
        nonProfitProfileOverviewResponseDTO.setDonationInstructions(exemptOrgEntity.getDonationInstructions());
        nonProfitProfileOverviewResponseDTO.setCurrentlyAcceptingDonations(exemptOrgEntity.isCurrentlyAcceptingDonations());

        return nonProfitProfileOverviewResponseDTO;
    }
} 