package com.wellfed.backend.controllers;

import com.wellfed.backend.dtos.UserCreationRequestDTO;
import com.wellfed.backend.dtosToFrontend.UserAutocompleteLookupDTO;
import com.wellfed.backend.entities.UserEntity;
import com.wellfed.backend.enums.BusinessStatus;
import com.wellfed.backend.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "${frontend.url}")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/create")
    public ResponseEntity<UserEntity> createUser(@RequestBody UserCreationRequestDTO request) {
        UserEntity user = userService.createUserEntryPoint(
                request.getFirebaseUid(),
                request.getEmail(),
                request.getDisplayName(),
                request.isEmailVerified(),
                request.getStreet(),
                request.getCity(),
                request.getState(),
                request.getZip(),
                request.getEin(),
                request.getPhone(),
                request.getNonProfitCcEmails()
        );
        return ResponseEntity.ok(user);
    }

    @GetMapping("/business-details")
    public ResponseEntity<BusinessStatus> getUserDetails(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        BusinessStatus status = userService.getUserBusinessStatusEntryPoint(firebaseUid);
        return ResponseEntity.ok(status);
    }

    @GetMapping("/ein-lookup")
    public ResponseEntity<List<UserAutocompleteLookupDTO>> lookupByEin(@RequestParam String ein) {
        return ResponseEntity.ok(userService.userEinLookupEntryPoint(ein));
    }
} 