package com.freefare.backend.services;

import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.exceptions.CustomResourceNotFoundException;
import com.freefare.backend.exceptions.CustomRuntimeException;
import com.freefare.backend.exceptions.UserNotFoundException;
import com.freefare.backend.repositories.UserRepository;
import org.springframework.core.env.Environment;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import com.freefare.backend.dtosFromFrontend.DonationReceiptRequestDTO;
import com.freefare.backend.entities.DonationEventEntity;
import com.freefare.backend.enums.DonationVerificationStatus;
import com.freefare.backend.repositories.DonationEventRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import com.freefare.backend.dtosToFrontend.DonationHistoryResponseDTO;
import lombok.extern.slf4j.Slf4j;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.ArrayList;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import com.freefare.backend.dtosToFrontend.PendingReceiptDTO;
import com.freefare.backend.dtosToFrontend.PaginatedPendingReceiptsDTO;
import org.springframework.transaction.annotation.Transactional;
import java.time.temporal.ChronoUnit;

@Slf4j
@Service
public class DonationReceiptService {

    private String bucketName;

    private String region;

    private String unsignedReceiptsPrefix;

    private String signedReceiptsPrefix;

    private final S3Client s3Client;

    private final TemplateEngine templateEngine;

    private final DonationEventRepository donationEventRepository;

    private final UserRepository userRepository;

    private final EmailService emailService;

    private Environment environment;

    @Value("${backend.url}")
    private String backendUrl;

    private final S3Presigner s3Presigner;

    public DonationReceiptService(
            @Value("${aws.s3.bucket.name}") String bucketName,
            @Value("${aws.s3.region}") String region,
            @Value("${aws.s3.bucket.unsigned-receipts-prefix}") String unsignedReceiptsPrefix,
            @Value("${aws.s3.bucket.signed-receipts-prefix}") String signedReceiptsPrefix,
            DonationEventRepository donationEventRepository,
            UserRepository userRepository,
            EmailService emailService
    ){
        this.bucketName = bucketName;
        this.region = region;
        this.unsignedReceiptsPrefix = unsignedReceiptsPrefix;
        this.signedReceiptsPrefix = signedReceiptsPrefix;
        this.donationEventRepository = donationEventRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;

        this.s3Client = S3Client.builder()
            .region(Region.of(region))
            .build();

        this.s3Presigner = S3Presigner.builder()
            .region(Region.of(region))
            .build();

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
    public void generateAndSendBulkReceiptsEntryPoint(String firebaseUid, DonationReceiptRequestDTO request) {
        generateAndSendBulkReceipts(firebaseUid, request);
    }

    private void generateAndSendBulkReceipts(String firebaseUid, DonationReceiptRequestDTO request) {
        List<UserEntity> users = userRepository.findDonorAndRecipient(firebaseUid, request.getRecipientEin());
        
        UserEntity user = users.stream()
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

        try {
            // Process each donation
            for (DonationEventEntity donation : donations) {
                String s3Key = processAndUploadReceipt(donation);
                uploadedKeys.add(s3Key);
                
                // Set recipient info based on what was provided
                donation.setRecipientUser(recipientUser);
                donation.setRecipientEmail(recipientUser != null ? recipientUser.getEmail() : request.getRecipientEmail());
                
                updatedDonations.add(donation);
            }
            
            // All uploads successful, now save to database
            donationEventRepository.saveAll(updatedDonations);

            // Send email only if no WellFed user was selected (email-only flow)
            if (recipientUser == null && request.getRecipientEmail() != null) {
                sendVerificationEmail(donations, request.getRecipientEmail(), request.getDonorEmail());
            }

        } catch (Exception e) {
            // Rollback S3 uploads
            for (String key : uploadedKeys) {
                try {
                    deleteFromS3(key);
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
        String s3Key = receiptToken;
        uploadReceiptForm(htmlContent, s3Key);

        // Store just the key in the database, but include the prefix
        donation.setReceiptFormUrl(unsignedReceiptsPrefix + "/" + s3Key + ".html");
        donation.setReceiptToken(receiptToken);
        donation.setVerificationStatus(DonationVerificationStatus.PENDING);
        donation.setReceiptFormGeneratedAt(Instant.now());

        return unsignedReceiptsPrefix + "/" + s3Key + ".html";
    }

    private String generateReceiptHtml(DonationEventEntity donation, String token) {
        Context context = new Context();
        context.setVariable("donation", donation);
        context.setVariable("token", token);
        context.setVariable("backendUrl", backendUrl);

        return templateEngine.process("receipt-form", context);
    }

    private String uploadReceiptForm(String htmlContent, String token) {
        String s3Key = String.format("%s/%s.html", unsignedReceiptsPrefix, token);
        try {
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(s3Key)
                .contentType("text/html")
                .build();

            s3Client.putObject(putObjectRequest, 
                RequestBody.fromString(htmlContent));
        } catch (S3Exception e) {
            throw new CustomRuntimeException("Failed to upload receipt form to S3");
        }
        return s3Key;
    }

    private void deleteFromS3(String key) {
        DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder()
                .bucket(bucketName)
                .key(key)
                .build();
        s3Client.deleteObject(deleteRequest);
    }

    private String generatePresignedUrl(String s3Key, long amount, ChronoUnit unit) {
        try {
            GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.of(amount, unit))
                .getObjectRequest(GetObjectRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .build())
                .build();

            return s3Presigner.presignGetObject(presignRequest).url().toString();
        } catch (Exception e) {
            throw new CustomRuntimeException("Failed to generate presigned URL");
        }
    }

    private void sendVerificationEmail(List<DonationEventEntity> donations, String recipientEmail, String donorEmail) {
        // Create a map of donation token to presigned URL
        Map<String, String> donationUrls = donations.stream()
            .collect(Collectors.toMap(
                DonationEventEntity::getReceiptToken,  // use token as key
                donation -> {
                    String s3Key = String.format("%s/%s.html", unsignedReceiptsPrefix, donation.getReceiptToken());
                    return generatePresignedUrl(s3Key, 7, ChronoUnit.DAYS);
                }
            ));

        Context context = new Context();
        context.setVariable("donations", donations);
        context.setVariable("donorEmail", donorEmail);
        context.setVariable("donationUrls", donationUrls);
        
        String emailContent = templateEngine.process("verification-email", context);
        
        String donorOrgName = donations.getFirst().getUser().getDisplayName();
        
        emailService.sendHtmlEmail(
            recipientEmail,
            String.format("Donation Receipt Verification Required: %s", donorOrgName),
            emailContent
        );
    }

//    public void handleReceiptSubmission(String token, String signature) {
//        DonationEventEntity donation = donationEventRepository.findByReceiptToken(token)
//            .orElseThrow(() -> new IllegalArgumentException("Invalid receipt token"));
//
//        // Generate final PDF with signature
//        byte[] pdfContent = generateSignedPdf(donation, signature);
//
//        // Upload to S3
//        String s3Key = String.format("%s/%s.pdf", signedReceiptsPrefix, token);
//        uploadSignedReceipt(pdfContent, s3Key);
//
//        // Update donation status
//        donation.setVerificationStatus(DonationVerificationStatus.VERIFIED_BY_NONPROFIT);
//        donation.setSignedReceiptUrl(buildS3Url(s3Key));
//        donation.setVerifiedAt(Instant.now());
//
//        donationEventRepository.save(donation);
//    }

    private byte[] generateSignedPdf(DonationEventEntity donation, String signature) {
        // TODO: Implement PDF generation with signature
        return new byte[0];
    }

    private void uploadSignedReceipt(byte[] pdfContent, String s3Key) {
        try {
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(s3Key)
                .contentType("application/pdf")
                .build();

            s3Client.putObject(putObjectRequest,
                RequestBody.fromBytes(pdfContent));
        } catch (S3Exception e) {
            throw new CustomRuntimeException("Failed to upload signed receipt to S3");
        }
    }

    public PaginatedPendingReceiptsDTO getPendingReceipts(String firebaseUid, int page, int size) {
        List<PendingReceiptDTO> pendingReceipts = donationEventRepository
            .findPendingReceiptsByRecipientFirebaseUidPaginated(firebaseUid, size, page * size)
            .stream()
            .map(projection -> {
                PendingReceiptDTO dto = new PendingReceiptDTO();
                dto.setExtId(projection.getExtId());
                dto.setDonationDate(projection.getDonationDate());
                dto.setDonorName(projection.getDonorName());
                dto.setTotalValue(projection.getTotalValue());
                dto.setReceiptToken(projection.getReceiptToken());

                // Generate presigned URL
                String presignedUrl = generatePresignedUrl(projection.getReceiptFormUrl(), 8, ChronoUnit.HOURS);
                dto.setReceiptFormUrl(presignedUrl);
                
                return dto;
            })
            .collect(Collectors.toList());

        long totalReceipts = donationEventRepository.countPendingReceiptsByRecipientFirebaseUid(firebaseUid);
        int totalPages = (int) Math.ceil((double) totalReceipts / size);

        PaginatedPendingReceiptsDTO response = new PaginatedPendingReceiptsDTO();
        response.setReceipts(pendingReceipts);
        response.setCurrentPage(page);
        response.setTotalPages(totalPages);
        response.setTotalElements(totalReceipts);

        return response;
    }

} 