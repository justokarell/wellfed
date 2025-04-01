package com.wellfed.backend.services;

import com.wellfed.backend.dtosFromFrontend.DonationReceiptRequestDTO;
import com.wellfed.backend.dtosToFrontend.DonationHistoryResponseDTO;
import com.wellfed.backend.dtosToFrontend.PaginatedReceiptsDTO;
import com.wellfed.backend.dtosToFrontend.ReceiptDTO;
import com.wellfed.backend.entities.DonationEventEntity;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.enums.DonationVerificationStatus;
import com.wellfed.backend.exceptions.CustomIllegalArgumentException;
import com.wellfed.backend.exceptions.CustomRuntimeException;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.repositories.DonationEventRepository;
import com.wellfed.backend.repositories.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
public class DonationReceiptService {

    private final TemplateEngine templateEngine;
    private final DonationEventRepository donationEventRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    @Autowired
    private AWSService awsService;
    @Autowired
    private PdfGenerationService pdfGenerationService;
    @Value("${public.backend.url}")
    private String publicBackendUrl;

    @Value("${aws.s3.bucket.unsigned-receipts-prefix}")
    private String unsignedReceiptsPrefix;

    @Value("${aws.s3.bucket.signed-receipts-prefix}")
    private String signedReceiptsPrefix;

    public DonationReceiptService(
            @Value("${aws.s3.bucket.name}") String bucketName,
            @Value("${aws.s3.region}") String region,
            @Value("${aws.s3.bucket.unsigned-receipts-prefix}") String unsignedReceiptsPrefix,
            @Value("${aws.s3.bucket.signed-receipts-prefix}") String signedReceiptsPrefix,
            DonationEventRepository donationEventRepository,
            UserRepository userRepository,
            EmailService emailService
    ) {
        this.unsignedReceiptsPrefix = unsignedReceiptsPrefix;
        this.signedReceiptsPrefix = signedReceiptsPrefix;
        this.donationEventRepository = donationEventRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;

        // Configure Thymeleaf template engine
        ClassLoaderTemplateResolver templateResolver = new ClassLoaderTemplateResolver();
        templateResolver.setPrefix("templates/");
        templateResolver.setSuffix(".html");
        templateResolver.setTemplateMode("HTML");
        templateResolver.setCharacterEncoding("UTF-8");

        this.templateEngine = new TemplateEngine();
        this.templateEngine.setTemplateResolver(templateResolver);
    }

    @Transactional
    public void bulkDeleteReceiptsEntryPoint(String firebaseUid, DonationReceiptRequestDTO donationReceiptRequestDTO) {
        bulkDeleteReceipts(firebaseUid, donationReceiptRequestDTO);
    }

    private void bulkDeleteReceipts(String firebaseUid, DonationReceiptRequestDTO donationReceiptRequestDTO) {
        // See if user exists
        userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        List<DonationEventEntity> donations = donationEventRepository.findAllByExtIdIn(
                donationReceiptRequestDTO.getDonations().stream()
                        .map(DonationHistoryResponseDTO::getExtId)
                        .collect(Collectors.toList())
        );

        // Check if any donations are already deleted (not found)
        if (donations.size() < donationReceiptRequestDTO.getDonations().size()) {
            throw new CustomRuntimeException("One or more receipts have already been deleted");
        }

        // Check if all donations are in a deletable state
        for (DonationEventEntity donation : donations) {
            if (donation.getVerificationStatus() != DonationVerificationStatus.UNVERIFIED &&
                    donation.getVerificationStatus() != DonationVerificationStatus.PENDING_EMAIL &&
                    donation.getVerificationStatus() != DonationVerificationStatus.PENDING_NONPROFIT) {
                throw new CustomRuntimeException("Only Unverified or Pending Receipts can be deleted");
            }
        }

        try {
            // Process each donation
            for (DonationEventEntity donation : donations) {
                // If receipt form exists, replace it with a watermarked version
                if (donation.getReceiptFormUrl() != null) {
                    try {
                        // Get the original HTML content
                        byte[] originalContent = awsService.downloadFromS3(donation.getReceiptFormUrl());
                        String originalHtml = new String(originalContent, StandardCharsets.UTF_8);

                        // Apply watermark and disable javascript
                        String modifiedHtml = createDeletedReceiptHtml(originalHtml);

                        // Upload the modified version to S3 with the same key
                        awsService.uploadToS3(
                                modifiedHtml.getBytes(StandardCharsets.UTF_8),
                                donation.getReceiptFormUrl(),
                                "text/html"
                        );
                    } catch (Exception e) {
                        log.error("Failed to modify receipt form for deletion", e);
                        throw new CustomRuntimeException("Failed to process receipt for deletion: " + e.getMessage());
                    }
                }
            }

            // All S3 replacements successful, now delete from database
            donationEventRepository.deleteAll(donations);

        } catch (Exception e) {
            log.error("Failed to delete receipts", e);
            throw new CustomRuntimeException("Failed to delete receipts: " + e.getMessage());
        }
    }

    /**
     * Creates a "deleted" version of a receipt HTML by adding a watermark,
     * disabling interactive elements, and adding a deletion notice.
     *
     * @param originalHtml The original receipt HTML content
     * @return Modified HTML with watermark and disabled functionality
     */
    private String createDeletedReceiptHtml(String originalHtml) {
        // Create watermark and deleted message HTML
        String watermarkHtml =
                "<div style=\"position: fixed; top: 0; left: 0; width: 100%; height: 100%; " +
                        "display: flex; justify-content: center; align-items: center; pointer-events: none; z-index: 1000;\">" +
                        "<div style=\"font-size: 5rem; font-weight: bold; color: rgba(255, 0, 0, 0.2); " +
                        "transform: rotate(-45deg); white-space: nowrap; text-align: center; line-height: 1.2;\">" +
                        "THIS RECEIPT HAS BEEN<br>DELETED BY THE<br>DONOR ORGANIZATION</div></div>";

        String deletedMessageHtml =
                "<div style=\"background-color: #ffebee; border-left: 4px solid #f44336; " +
                        "padding: 1rem; margin: 2rem 0; color: #b71c1c;\">" +
                        "<h2>This receipt has been deleted by the donor organization</h2>" +
                        "<p>This donation receipt is no longer available for verification. " +
                        "Please contact the donor organization if you need further information.</p></div>";

        // Remove JavaScript by removing script tags
        String modifiedHtml = originalHtml.replaceAll("<script[\\s\\S]*?</script>", "");

        // Disable form elements
        modifiedHtml = modifiedHtml.replace("<input ", "<input disabled ");
        modifiedHtml = modifiedHtml.replace("<button ", "<button disabled ");

        // Add watermark after body tag
        modifiedHtml = modifiedHtml.replace("<body>", "<body>" + watermarkHtml);

        // Add deleted message after container div
        modifiedHtml = modifiedHtml.replace("<div class=\"container\">",
                "<div class=\"container\">" + deletedMessageHtml);

        // Change title to indicate deletion
        modifiedHtml = modifiedHtml.replace("<title>Donation Receipt Verification</title>",
                "<title>Donation Receipt - DELETED</title>");

        return modifiedHtml;
    }

    @Transactional
    public void generateAndConfirmBulkReceiptsManuallyEntryPoint(String firebaseUid, DonationReceiptRequestDTO request) {
        generateAndConfirmBulkReceiptsManually(firebaseUid, request);
    }

    private void generateAndConfirmBulkReceiptsManually(String firebaseUid, DonationReceiptRequestDTO request) {
        // See if user exists
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        // Get timezone from request, default to America/New_York if not provided
        ZoneId timezone = request.getTimezone() != null ?
                ZoneId.of(request.getTimezone()) :
                ZoneId.of("America/New_York");

        List<DonationEventEntity> donations = donationEventRepository.findAllByExtIdIn(
                request.getDonations().stream()
                        .map(DonationHistoryResponseDTO::getExtId)
                        .collect(Collectors.toList())
        );

        // Track successful uploads to handle rollback if needed
        List<String> uploadedKeys = new ArrayList<>();
        List<DonationEventEntity> updatedDonations = new ArrayList<>();

        try {
            // Process each donation
            for (DonationEventEntity donation : donations) {
                String receiptToken = UUID.randomUUID().toString();
                donation.setReceiptToken(receiptToken);

                // Set verification/confirmation time to now with provided timezone
                Instant confirmationTime = Instant.now();
                ZonedDateTime zonedTime = ZonedDateTime.ofInstant(confirmationTime, timezone);

                donation.setReceiptFormGeneratedAt(confirmationTime);
                donation.setVerifiedAt(confirmationTime);
                donation.setVerificationStatus(DonationVerificationStatus.SELF_VERIFIED);

                // Generate PDF directly
                byte[] pdfContent = pdfGenerationService.generateSignedPdf(
                        donation,
                        String.format("Self-verified by %s on %s at %s",
                                user.getDisplayName(),
                                zonedTime.format(DateTimeFormatter.ofPattern("MM/dd/yyyy")),
                                zonedTime.format(DateTimeFormatter.ofPattern("hh:mm a z"))
                        )
                );

                // Upload to S3
                String s3Key = String.format("%s/%s.pdf", signedReceiptsPrefix, receiptToken);

                awsService.uploadToS3(pdfContent, s3Key, "application/pdf");
                uploadedKeys.add(s3Key);

                // Update donation with signed receipt URL
                donation.setSignedReceiptUrl(s3Key);
                updatedDonations.add(donation);
            }

            // All uploads successful, now save to database
            donationEventRepository.saveAll(updatedDonations);

        } catch (Exception e) {
            // Rollback S3 uploads
            for (String key : uploadedKeys) {
                try {
                    awsService.deleteFromS3(key);
                } catch (Exception deleteError) {
                    log.error("Failed to delete S3 object during rollback: " + key, deleteError);
                }
            }
            throw e; // Re-throw to trigger transaction rollback
        }
    }

    @Transactional
    public void generateAndSendBulkReceiptsEntryPoint(String firebaseUid, DonationReceiptRequestDTO request) {
        generateAndSendBulkReceipts(firebaseUid, request);
    }

    private void generateAndSendBulkReceipts(String firebaseUid, DonationReceiptRequestDTO request) {
        List<UserEntity> users = userRepository.findDonorAndRecipient(firebaseUid, request.getRecipientEin());

        // See if user exists
        users.stream()
                .filter(u -> u.getFirebaseUid().equals(firebaseUid))
                .findFirst()
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        UserEntity recipientUser = users.stream()
                .filter(u -> !u.getFirebaseUid().equals(firebaseUid))
                .findFirst()
                .orElse(null);

        List<DonationEventEntity> donations = donationEventRepository.findAllByExtIdIn(
                request.getDonations().stream()
                        .map(DonationHistoryResponseDTO::getExtId)
                        .collect(Collectors.toList())
        );

        // Track successful uploads to handle rollback if needed
        List<String> uploadedKeys = new ArrayList<>();
        List<DonationEventEntity> updatedDonations = new ArrayList<>();

        // Look up user by email in the event a for-profit business sends a receipt via email-only, and this email belongs to a WellFed user
        UserEntity emailMatchedWellFedUser = null;
        if (recipientUser == null && request.getRecipientEmail() != null) {
            emailMatchedWellFedUser = userRepository.findByEmail(request.getRecipientEmail()).orElse(null);
        }

        try {
            // Process each donation
            for (DonationEventEntity donation : donations) {
                String s3Key = processAndUploadReceipt(donation);
                uploadedKeys.add(s3Key);

                // Set recipient info based on what was provided
                if (recipientUser != null) {
                    donation.setRecipientUser(recipientUser);
                    donation.setRecipientEmail(recipientUser.getEmail());
                    donation.setVerificationStatus(DonationVerificationStatus.PENDING_NONPROFIT);
                } else {
                    donation.setRecipientEmail(request.getRecipientEmail());
                    if (emailMatchedWellFedUser != null) {
                        donation.setRecipientUser(emailMatchedWellFedUser);
                    }
                    donation.setVerificationStatus(DonationVerificationStatus.PENDING_EMAIL);
                }

                updatedDonations.add(donation);
            }

            // All uploads successful, now save to database
            donationEventRepository.saveAll(updatedDonations);

            // Email Flow
            if (recipientUser == null && request.getRecipientEmail() != null) { // Email only
                sendVerificationEmail(donations, request.getRecipientEmail(), request.getDonorEmail(), request.getDonationInstructions(), request.getCcEmails());
            } else { // If sending to a user in-app, send a verification email as well
                sendVerificationEmail(donations, recipientUser.getEmail(), request.getDonorEmail(), request.getDonationInstructions(), recipientUser.getNonProfitCcEmails());
            }

        } catch (Exception e) {
            // Rollback S3 uploads
            for (String key : uploadedKeys) {
                try {
                    awsService.deleteFromS3(key);
                } catch (Exception deleteError) {
                    log.error("Failed to delete S3 object during rollback: " + key, deleteError);
                }
            }
            throw e; // Re-throw to trigger transaction rollback
        }
    }

    private String processAndUploadReceipt(DonationEventEntity donation) {
        String receiptToken = UUID.randomUUID().toString();
        String htmlContent = generateReceiptHtml(donation, receiptToken);

        // Upload receipt to AWS
        String s3Key = String.format("%s/%s.html", unsignedReceiptsPrefix, receiptToken);
        awsService.uploadToS3(htmlContent.getBytes(StandardCharsets.UTF_8), s3Key, "text/html");

        // Store just the key in the database, but include the prefix
        donation.setReceiptFormUrl(unsignedReceiptsPrefix + "/" + receiptToken + ".html");
        donation.setReceiptToken(receiptToken);
        donation.setReceiptFormGeneratedAt(Instant.now());

        return unsignedReceiptsPrefix + "/" + receiptToken + ".html";
    }

    private String generateReceiptHtml(DonationEventEntity donation, String token) {
        Context context = new Context();
        context.setVariable("donation", donation);
        context.setVariable("token", token);
        context.setVariable("publicBackendUrl", publicBackendUrl);

        return templateEngine.process("receipt-form", context);
    }

    private void sendVerificationEmail(List<DonationEventEntity> donations, String recipientEmail,
                                       String donorEmail, String donationInstructions, Set<String> ccEmails) {
        // Create a map of donation token to presigned URL
        Map<String, String> donationUrls = donations.stream()
                .collect(Collectors.toMap(
                        DonationEventEntity::getReceiptToken,  // use token as key
                        donation -> {
                            String s3Key = String.format("%s/%s.html", unsignedReceiptsPrefix, donation.getReceiptToken());
                            return awsService.generatePresignedUrl(s3Key, 7, ChronoUnit.DAYS);
                        }
                ));

        // Calculate expiration date (7 days from now)
        ZonedDateTime expirationDate = ZonedDateTime.now().plus(7, ChronoUnit.DAYS);
        String formattedExpirationDate = expirationDate.format(DateTimeFormatter.ofPattern("MM/dd/yyyy"));

        Context context = new Context();
        context.setVariable("donations", donations);
        context.setVariable("donorEmail", donorEmail);
        context.setVariable("donationUrls", donationUrls);
        context.setVariable("expirationDate", formattedExpirationDate);

        // Add donation instructions if present
        if (StringUtils.isNotBlank(donationInstructions)) {
            context.setVariable("hasInstructions", true);
            context.setVariable("donationInstructions", donationInstructions);
        }

        // Generate email content
        String emailContent = templateEngine.process("verification-email", context);

        String donorOrgName = donations.getFirst().getUser().getDisplayName();

        emailService.wellfedEmailTemplateSender(
                recipientEmail,
                ccEmails,
                String.format("Donation Receipt Verification Required: %s", donorOrgName),
                emailContent
        );
    }

    @Transactional
    public void handleReceiptSubmissionEntryPoint(String token, String signature, boolean termsAccepted, String timezone) {
        handleReceiptSubmission(token, signature, termsAccepted, timezone);
    }

    private void handleReceiptSubmission(String token, String signature, boolean termsAccepted, String timezone) {
        if (!termsAccepted) {
            throw new CustomIllegalArgumentException("Terms must be accepted to verify the receipt");
        }

        DonationEventEntity donation = donationEventRepository.findByReceiptToken(token)
                .orElseThrow(() -> new CustomIllegalArgumentException("Invalid receipt token or this receipt has been deleted. Please contact the donor organization if they deleted this receipt"));

        // Validate token hasn't expired (e.g., 7 days)
        if (donation.getReceiptFormGeneratedAt().plus(7, ChronoUnit.DAYS).isBefore(Instant.now())) {
            throw new CustomIllegalArgumentException("Receipt has expired. Please contact the donor organization to send another copy of the receipt");
        }

        // Don't re-validate a receipt that's already been validated
        if (donation.getSignedReceiptUrl() != null) {
            throw new CustomIllegalArgumentException("This receipt has already been validated!");
        }

        String s3Key = null;
        try {
            // Set verification time with user's timezone
            donation.setVerifiedAt(ZonedDateTime.now(ZoneId.of(timezone)).toInstant());
            byte[] pdfContent = pdfGenerationService.generateSignedPdf(donation, signature);

            // Upload to S3
            s3Key = String.format("%s/%s.pdf", signedReceiptsPrefix, token);
            awsService.uploadToS3(pdfContent, s3Key, "application/pdf");

            // Update donation status;
            if (donation.getVerificationStatus() == DonationVerificationStatus.PENDING_EMAIL) {
                donation.setVerificationStatus(DonationVerificationStatus.VERIFIED_BY_EMAIL);
            } else {
                donation.setVerificationStatus(DonationVerificationStatus.VERIFIED_BY_NONPROFIT);
            }

            donation.setSignedReceiptUrl(s3Key);
            donationEventRepository.save(donation);
        } catch (Exception e) {
            // If S3 upload was completed but database transaction failed, cleanup the S3 object
            if (s3Key != null) {
                try {
                    awsService.deleteFromS3(s3Key);
                } catch (Exception deleteError) {
                    log.error("Failed to delete S3 object during rollback: " + s3Key, deleteError);
                }
            }
            throw e;
        }
    }

    public PaginatedReceiptsDTO getPendingReceiptsEntryPoint(String firebaseUid, int page, int size) {
        return getPendingReceipts(firebaseUid, page, size);
    }

    private PaginatedReceiptsDTO getPendingReceipts(String firebaseUid, int page, int size) {
        List<ReceiptDTO> pendingReceipts = donationEventRepository
                .findPendingReceiptsByRecipientFirebaseUidPaginated(firebaseUid, size, page * size)
                .stream()
                .map(projection -> {
                    ReceiptDTO dto = new ReceiptDTO();
                    dto.setExtId(projection.getExtId());
                    dto.setDonationDate(projection.getDonationDate());
                    dto.setDonorName(projection.getDonorName());
                    dto.setTotalValue(projection.getTotalValue());
                    dto.setReceiptToken(projection.getReceiptToken());

                    // Generate presigned URL
                    String presignedUrl = awsService.generatePresignedUrl(projection.getReceiptUrl(), 8, ChronoUnit.HOURS);
                    dto.setReceiptUrl(presignedUrl);

                    return dto;
                })
                .collect(Collectors.toList());

        long totalReceipts = donationEventRepository.countPendingReceiptsByRecipientFirebaseUid(firebaseUid);
        int totalPages = (int) Math.ceil((double) totalReceipts / size);

        PaginatedReceiptsDTO response = new PaginatedReceiptsDTO();
        response.setReceipts(pendingReceipts);
        response.setCurrentPage(page);
        response.setTotalPages(totalPages);
        response.setTotalElements(totalReceipts);

        return response;
    }

    public PaginatedReceiptsDTO getCompletedReceiptsEntryPoint(String firebaseUid, int page, int size) {
        return getCompletedReceipts(firebaseUid, page, size);
    }

    private PaginatedReceiptsDTO getCompletedReceipts(String firebaseUid, int page, int size) {
        List<ReceiptDTO> completedReceipts = donationEventRepository
                .findCompletedReceiptsByRecipientFirebaseUidPaginated(firebaseUid, size, page * size)
                .stream()
                .map(projection -> {
                    ReceiptDTO dto = new ReceiptDTO();
                    dto.setExtId(projection.getExtId());
                    dto.setDonationDate(projection.getDonationDate());
                    dto.setDonorName(projection.getDonorName());
                    dto.setTotalValue(projection.getTotalValue());
                    dto.setReceiptToken(projection.getReceiptToken());

                    // Generate presigned URL for the PDF
                    String presignedUrl = awsService.generatePresignedUrl(projection.getReceiptUrl(), 24, ChronoUnit.HOURS);
                    dto.setReceiptUrl(presignedUrl);

                    return dto;
                })
                .collect(Collectors.toList());

        // Add a count query for completed receipts
        long totalReceipts = donationEventRepository.countCompletedReceiptsByRecipientFirebaseUid(firebaseUid);
        int totalPages = (int) Math.ceil((double) totalReceipts / size);

        PaginatedReceiptsDTO response = new PaginatedReceiptsDTO();
        response.setReceipts(completedReceipts);
        response.setCurrentPage(page);
        response.setTotalPages(totalPages);
        response.setTotalElements(totalReceipts);

        return response;
    }

} 