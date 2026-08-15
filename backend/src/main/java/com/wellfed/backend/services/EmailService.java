package com.wellfed.backend.services;

import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.gmail.Gmail;
import com.google.api.services.gmail.GmailScopes;
import com.google.api.services.gmail.model.Message;
import com.google.auth.http.HttpCredentialsAdapter;
import com.google.auth.oauth2.GoogleCredentials;
import com.wellfed.backend.dtosFromFrontend.ContactMessageDTO;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.exceptions.CustomRuntimeException;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.apache.commons.codec.binary.Base64;
import jakarta.annotation.PostConstruct;

import jakarta.mail.Session;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;

import java.io.ByteArrayOutputStream;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.Collections;
import java.util.Properties;
import java.util.regex.Pattern;
import javax.naming.NamingException;
import javax.naming.directory.Attribute;
import javax.naming.directory.Attributes;
import javax.naming.directory.DirContext;
import javax.naming.directory.InitialDirContext;
import java.util.Hashtable;
import java.util.Set;

@Service
public class EmailService {
    // Factory for JSON parsing, used by Gmail API client
    private static final JsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();
    private static final String APPLICATION_NAME = "WellFed";

    // Regex pattern to validate email format
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$");

    // Email address that will appear in the "From" field
    @Value("${gmail.no.reply.email}")
    private String senderEmail;

    // Path to the service account credentials JSON file
    @Value("${google.workspace.no.reply.service.account.credentials.base.64}")
    private String googleWorkspaceNoReplyServiceAccountCredentialsBase64;

    // Gmail API client instance
    private Gmail gmailService;

    @Autowired
    private UserRepository userRepository;

    public EmailService() {
    }

    // Initialize Gmail service after Spring has set all the properties
    @PostConstruct
    @PostConstruct
    private void initializeGmailService() {
        if (googleWorkspaceNoReplyServiceAccountCredentialsBase64 == null ||
            googleWorkspaceNoReplyServiceAccountCredentialsBase64.isBlank()) {
            gmailService = null;
            return;
        }
    
        try {
            final NetHttpTransport httpTransport = GoogleNetHttpTransport.newTrustedTransport();
    
            GoogleCredentials credentials = getCredentials()
                    .createScoped(Collections.singleton(GmailScopes.GMAIL_SEND))
                    .createDelegated(senderEmail);
    
            HttpCredentialsAdapter credentialsAdapter = new HttpCredentialsAdapter(credentials);
    
            gmailService = new Gmail.Builder(httpTransport, JSON_FACTORY, credentialsAdapter)
                    .setApplicationName(APPLICATION_NAME)
                    .build();
        } catch (Exception e) {
            throw new CustomRuntimeException("Failed to initialize Gmail service: " + e.getMessage());
        }
    }

    // Main method to send HTML emails
    protected void wellfedEmailTemplateSender(String to, Set<String> cc, String subject, String htmlContent) {
        // Validate primary recipient email format and domain
        if (gmailService == null) {
            throw new CustomRuntimeException("Email service is not configured");
        }
        if (!isValidEmail(to)) {
            throw new CustomRuntimeException("Invalid primary recipient email address format or domain");
        }

        // Validate CC emails if present
        if (cc != null && !cc.isEmpty()) {
            for (String ccEmail : cc) {
                if (!isValidEmail(ccEmail)) {
                    throw new CustomRuntimeException("Invalid CC recipient email address format or domain: " + ccEmail);
                }
            }
        }

        try {
            // Create a new email message using JavaMail
            Properties props = new Properties();
            Session session = Session.getDefaultInstance(props, null);
            MimeMessage email = new MimeMessage(session);

            // Set email headers (from, to, subject) and content
            email.setFrom(new InternetAddress(senderEmail));
            email.addRecipient(jakarta.mail.Message.RecipientType.TO, new InternetAddress(to));

            // Add CC recipients if present
            if (cc != null && !cc.isEmpty()) {
                for (String ccEmail : cc) {
                    email.addRecipient(jakarta.mail.Message.RecipientType.CC, new InternetAddress(ccEmail));
                }
            }

            email.setSubject(subject);
            email.setContent(htmlContent, "text/html; charset=utf-8");

            // Convert the email to Gmail API format
            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            email.writeTo(buffer);  // Write the MIME message to a byte array
            byte[] rawMessageBytes = buffer.toByteArray();
            String encodedEmail = Base64.encodeBase64URLSafeString(rawMessageBytes);  // Encode for Gmail API
            Message message = new Message();
            message.setRaw(encodedEmail);

            // Send the email using Gmail API
            // "me" refers to the authenticated user (our service account acting as senderEmail)
            gmailService.users().messages().send("me", message).execute();

        } catch (Exception e) {
            throw new CustomRuntimeException("Failed to send email: " + e.getMessage());
        }
    }

    // Helper method to load Google service account credentials from base64 encoded string
    private GoogleCredentials getCredentials() {
        try {
            // Decode the base64 encoded service account credentials
            byte[] decodedCredentials = Base64.decodeBase64(googleWorkspaceNoReplyServiceAccountCredentialsBase64);
            try (InputStream inputStream = new ByteArrayInputStream(decodedCredentials)) {
                return GoogleCredentials.fromStream(inputStream);
            }
        } catch (Exception e) {
            throw new CustomRuntimeException("Failed to load Gmail credentials: " + e.getMessage());
        }
    }

    // Add these validation methods
    boolean isValidEmail(String email) {
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return false;
        }

        String domain = email.substring(email.indexOf('@') + 1);
        return hasMxRecord(domain);
    }

    private boolean hasMxRecord(String domain) {
        try {
            Hashtable<String, String> env = new Hashtable<>();
            env.put("java.naming.factory.initial", "com.sun.jndi.dns.DnsContextFactory");
            DirContext dirContext = new InitialDirContext(env);

            Attributes attrs = dirContext.getAttributes(domain, new String[]{"MX"});
            Attribute attr = attrs.get("MX");

            return attr != null && attr.size() > 0;
        } catch (NamingException e) {
            return false;
        }
    }

    // Add this new method to EmailService
    public void sendFeedbackEmail(ContactMessageDTO contactMessageDTO, String firebaseUid) {
        UserEntity user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        String message = contactMessageDTO.getMessage();
        String subject = "Feedback";
        String htmlContent = String.format("""
                        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                            <div style="margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #eee;">
                                <strong style="color: #111;">From:</strong> %s
                            </div>
                            <div style="line-height: 1.6;">
                                %s
                            </div>
                        </div>
                        """,
                user.getDisplayName(),
                message
        );

        wellfedEmailTemplateSender("justo@wellfed.io", null, subject, htmlContent);
    }
} 
