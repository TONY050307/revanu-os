package com.revenueos.service;

import com.revenueos.dto.AuthRequest;
import com.revenueos.dto.AuthResponse;
import com.revenueos.dto.SignupRequest;
import com.revenueos.model.User;
import com.revenueos.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;

/**
 * Handles user registration and authentication.
 * Password storage: SHA-256 with a random 16-byte salt, stored as "base64salt:base64hash".
 * Session token: UUID issued on every successful login/signup.
 * No Spring Security dependency required.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;

    @Autowired
    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // ─── Signup ───────────────────────────────────────────────────────────────

    public AuthResponse signup(SignupRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        String passwordHash = hashPassword(request.getPassword());
        String sessionToken = UUID.randomUUID().toString();

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordHash);
        user.setSessionToken(sessionToken);

        user = userRepository.save(user);

        return new AuthResponse(user.getId(), user.getEmail(), user.getFullName(), sessionToken, null);
    }

    // ─── Login ────────────────────────────────────────────────────────────────

    public AuthResponse login(AuthRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!verifyPassword(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        // Rotate session token on every login
        String sessionToken = UUID.randomUUID().toString();
        user.setSessionToken(sessionToken);
        user = userRepository.save(user);

        return new AuthResponse(user.getId(), user.getEmail(), user.getFullName(), sessionToken, user.getBusinessId());
    }

    // ─── Password Hashing (SHA-256 + salt) ───────────────────────────────────

    private String hashPassword(String plainPassword) {
        try {
            SecureRandom random = new SecureRandom();
            byte[] salt = new byte[16];
            random.nextBytes(salt);

            MessageDigest md = MessageDigest.getInstance("SHA-256");
            md.update(salt);
            byte[] hash = md.digest(plainPassword.getBytes(StandardCharsets.UTF_8));

            String encodedSalt = Base64.getEncoder().encodeToString(salt);
            String encodedHash = Base64.getEncoder().encodeToString(hash);
            return encodedSalt + ":" + encodedHash;
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Password hashing failed", e);
        }
    }

    private boolean verifyPassword(String plainPassword, String storedHash) {
        try {
            String[] parts = storedHash.split(":");
            if (parts.length != 2) return false;

            byte[] salt = Base64.getDecoder().decode(parts[0]);
            byte[] expectedHash = Base64.getDecoder().decode(parts[1]);

            MessageDigest md = MessageDigest.getInstance("SHA-256");
            md.update(salt);
            byte[] actualHash = md.digest(plainPassword.getBytes(StandardCharsets.UTF_8));

            // Constant-time comparison
            if (actualHash.length != expectedHash.length) return false;
            int diff = 0;
            for (int i = 0; i < actualHash.length; i++) {
                diff |= actualHash[i] ^ expectedHash[i];
            }
            return diff == 0;
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Password verification failed", e);
        }
    }
}
