package com.revenueos.dto;

import java.util.UUID;

/**
 * Response DTO returned after successful login or signup.
 * Never contains the password or passwordHash.
 */
public class AuthResponse {

    private UUID userId;
    private String email;
    private String fullName;
    private String token;
    private UUID businessId; // null until onboarding is complete

    public AuthResponse() {}

    public AuthResponse(UUID userId, String email, String fullName, String token, UUID businessId) {
        this.userId = userId;
        this.email = email;
        this.fullName = fullName;
        this.token = token;
        this.businessId = businessId;
    }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public UUID getBusinessId() { return businessId; }
    public void setBusinessId(UUID businessId) { this.businessId = businessId; }
}
