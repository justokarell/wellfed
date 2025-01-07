package com.freefare.backend.security;

import com.google.firebase.auth.FirebaseToken;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.Collections;

public class FirebaseAuthenticationToken extends AbstractAuthenticationToken {
    private final FirebaseToken token;
    private final Object credentials;

    public FirebaseAuthenticationToken(FirebaseToken token, Object details) {
        super(Collections.singleton(new SimpleGrantedAuthority("ROLE_USER")));
        this.token = token;
        this.credentials = null;
        setAuthenticated(true);
        setDetails(details);
    }

    @Override
    public Object getCredentials() {
        return credentials;
    }

    @Override
    public Object getPrincipal() {
        return token.getClaims().get("sub");
    }
} 