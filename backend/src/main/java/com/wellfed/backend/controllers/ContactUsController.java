package com.wellfed.backend.controllers;

import com.wellfed.backend.dtosFromFrontend.ContactMessageDTO;
import com.wellfed.backend.services.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/contact")
@CrossOrigin(
    origins = "${frontend.url}",
    allowedHeaders = {"Accept-Encoding", "Content-Type"},
    exposedHeaders = {"Content-Encoding"}
)
public class ContactUsController {

    @Autowired
    private EmailService emailService;

    @PostMapping("/send-message")
    public ResponseEntity<Void> sendMessage(@RequestBody ContactMessageDTO contactMessageDTO, Authentication authentication) {

        String firebaseUid = authentication.getPrincipal().toString();
        emailService.sendFeedbackEmail(contactMessageDTO, firebaseUid);
        return ResponseEntity.ok().build();
    }
} 