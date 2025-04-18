package com.wellfed.backend.dtos;

import lombok.Data;

import java.util.Set;

@Data
public class UserCreationRequestDTO {
    private String firebaseUid;
    private String email;
    private String displayName;
    private boolean emailVerified;
    private String street;
    private String city;
    private String state;
    private String zip;
    private String ein;
    private String phone;
    private Set<String> nonProfitCcEmails;
} 