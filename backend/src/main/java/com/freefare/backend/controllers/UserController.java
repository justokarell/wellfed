package com.freefare.backend.controllers;

import com.freefare.backend.dtosToFrontend.ExemptOrgAutocompleteLookupDTO;
import com.freefare.backend.dtosToFrontend.UserAutocompleteLookupDTO;
import com.freefare.backend.enums.BusinessStatus;
import com.freefare.backend.services.UserService;
import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.dtos.UserCreationRequestDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;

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
            request.getEin()
        );
        return ResponseEntity.ok(user);
    }

    @GetMapping("/business-details")
    public ResponseEntity<BusinessStatus> getUserDetails(Authentication authentication) {
        String firebaseUid = authentication.getPrincipal().toString();
        BusinessStatus status = userService.getUserBusinessStatus(firebaseUid);
        return ResponseEntity.ok(status);
    }

    @GetMapping("/ein-lookup")
    public ResponseEntity<List<UserAutocompleteLookupDTO>> lookupByEin(@RequestParam String ein) {
        return ResponseEntity.ok(userService.userEinLookupEntryPoint(ein));
    }
} 