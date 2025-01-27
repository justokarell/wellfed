package com.freefare.backend.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Base64;

@Slf4j
@Configuration
public class FirebaseConfig {

    @Value("${google.application.credentials.base64}")
    private String googleApplicationCredentialsBase64;

    @PostConstruct
    public void initialize() {
        try {
            // Check if Firebase is already initialized
            if (FirebaseApp.getApps().isEmpty()) {
                GoogleCredentials credentials;
                
                if (googleApplicationCredentialsBase64 != null && !googleApplicationCredentialsBase64.isEmpty()) {
                    byte[] decodedCredentials = Base64.getDecoder().decode(googleApplicationCredentialsBase64);
                    // Try to read from file path first
                    try (InputStream serviceAccount = new ByteArrayInputStream(decodedCredentials)) {
                        credentials = GoogleCredentials.fromStream(serviceAccount);
                        log.info("Firebase Admin SDK initialized successfully using credentials file");
                    }
                } else {
                    log.error("GOOGLE_APPLICATION_CREDENTIALS environment variable not found");
                    throw new RuntimeException("Firebase credentials file path not found in environment variables");
                }

                FirebaseOptions options = FirebaseOptions.builder()
                        .setCredentials(credentials)
                        .build();

                FirebaseApp.initializeApp(options);
            } else {
                log.info("Firebase Admin SDK already initialized");
            }
        } catch (IOException e) {
            log.error("Failed to initialize Firebase Admin SDK: {}", e.getMessage());
            throw new RuntimeException("Failed to initialize Firebase Admin SDK", e);
        }
    }
} 