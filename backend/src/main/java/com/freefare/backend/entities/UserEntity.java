package com.freefare.backend.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Data;
import org.locationtech.jts.geom.Point;

@Entity
@Table(name = "users")
@Data
public class UserEntity extends AbstractEntity {

    @Column(nullable = false, unique = true)
    private String firebaseUid;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String displayName;

    @Column(nullable = false)
    private boolean emailVerified;

    @Column(nullable = false)
    private String street;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(nullable = false)
    private String zip;

    @JsonIgnore //Can't be directly serialized by Jackson. Causes an infinite recursion issue
    private Point coordinates;
} 