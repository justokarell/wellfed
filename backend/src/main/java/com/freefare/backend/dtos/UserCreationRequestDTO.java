package com.freefare.backend.dtos;

import lombok.Data;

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
} 