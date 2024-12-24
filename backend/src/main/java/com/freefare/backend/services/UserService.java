package com.freefare.backend.services;

import com.freefare.backend.entities.UserEntity;
import com.freefare.backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public UserEntity createUser(String firebaseUid, String email, String displayName, boolean emailVerified) {
        if (userRepository.existsByFirebaseUid(firebaseUid)) {
            throw new RuntimeException("User already exists");
        }

        UserEntity user = new UserEntity();
        user.setFirebaseUid(firebaseUid);
        user.setEmail(email);
        user.setDisplayName(displayName);
        user.setEmailVerified(emailVerified);

        return userRepository.save(user);
    }
} 