package com.wellfed.backend.services;

import com.wellfed.backend.exceptions.CustomRuntimeException;
import org.apache.commons.io.IOUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.time.Duration;
import java.time.temporal.ChronoUnit;

@Service
public class AWSService {
    private static final Logger log = LoggerFactory.getLogger(AWSService.class);

    private final String bucketName;
    private final S3Client s3Client;
    private final S3Presigner s3Presigner;

    public AWSService(
            @Value("${aws.s3.bucket.name}") String bucketName,
            @Value("${aws.s3.region}") String region) {
        this.bucketName = bucketName;

        this.s3Client = S3Client.builder()
                .region(Region.of(region))
                .build();

        this.s3Presigner = S3Presigner.builder()
                .region(Region.of(region))
                .build();
    }

    /**
     * Upload content to S3 bucket
     *
     * @param content     The content to upload
     * @param s3Key       The S3 key (path) where the content will be stored
     * @param contentType The content type (e.g., "text/html", "application/pdf")
     */
    public void uploadToS3(byte[] content, String s3Key, String contentType) {
        try {
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .contentType(contentType)
                    .build();

            s3Client.putObject(putObjectRequest, RequestBody.fromBytes(content));
        } catch (S3Exception e) {
            log.error("Failed to upload to S3: {}", e.getMessage());
            throw new CustomRuntimeException("Failed to upload to S3: " + e.getMessage());
        }
    }

    /**
     * Download content from S3 bucket
     *
     * @param s3Key The S3 key (path) to download
     * @return The content as a byte array
     */
    public byte[] downloadFromS3(String s3Key) {
        try {
            GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .build();

            ResponseInputStream<GetObjectResponse> response = s3Client.getObject(getObjectRequest);
            return IOUtils.toByteArray(response);
        } catch (Exception e) {
            log.error("Failed to download from S3: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Delete an object from S3 bucket
     *
     * @param s3Key The S3 key (path) to delete
     */
    public void deleteFromS3(String s3Key) {
        try {
            DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .build();
            s3Client.deleteObject(deleteRequest);
        } catch (S3Exception e) {
            log.error("Failed to delete from S3: {}", e.getMessage());
            throw new CustomRuntimeException("Failed to delete from S3: " + e.getMessage());
        }
    }

    /**
     * Generate a presigned URL for temporary access to an S3 object
     *
     * @param s3Key  The S3 key (path) to generate URL for
     * @param amount The amount of time the URL will be valid
     * @param unit   The time unit for the duration
     * @return The presigned URL as a string
     */
    public String generatePresignedUrl(String s3Key, long amount, ChronoUnit unit) {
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
            log.error("Failed to generate presigned URL: {}", e.getMessage());
            throw new CustomRuntimeException("Failed to generate presigned URL: " + e.getMessage());
        }
    }
} 