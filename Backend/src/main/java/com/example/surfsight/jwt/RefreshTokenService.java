package com.example.surfsight.jwt;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.surfsight.entities.RefreshToken;
import com.example.surfsight.repositories.RefreshTokenRepository;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository repo;
    private final SecureRandom rng = new SecureRandom();

    @Value("${security.jwt.refreshDays:14}")
    private long refreshDays;

    public RefreshTokenService(RefreshTokenRepository repo) {
        this.repo = repo;
    }

    /** Create a new opaque refresh token row and return the token string. */
    @Transactional
    public String createTokenForUser(Long userId) {
        RefreshToken rt = new RefreshToken();
        rt.setUserId(userId);
        rt.setToken(newToken());
        rt.setExpiresAt(Instant.now().plus(Duration.ofDays(refreshDays)));
        rt.setRevoked(false);
        repo.save(rt);
        return rt.getToken();
    }

    @Transactional(readOnly = true)
    public Long validateAndConsume(String token) {
        RefreshToken rt = repo.findByToken(token).orElseThrow(() -> unauthorized("Invalid refresh token"));
        if (rt.isRevoked())
            throw unauthorized("Refresh token revoked");
        if (rt.getExpiresAt().isBefore(Instant.now()))
            throw unauthorized("Refresh token expired");
        return rt.getUserId();
    }
    /** Rotate: revoke old token, create new one. */
    @Transactional
    public String rotate(String oldToken, Long userId) {
        repo.findByToken(oldToken).ifPresent(rt -> {
            rt.setRevoked(true);
            repo.save(rt);
        });
        return createTokenForUser(userId);
    }

    /** Revoke a specific token (used by logout). */
    @Transactional
    public void revoke(String token) {
        repo.findByToken(token).ifPresent(rt -> {
            rt.setRevoked(true);
            repo.save(rt);
        });
    }

    // /** (Optional) Revoke all tokens for a user. */
    // @Transactional
    // public long revokeAllForUser(Long userId) {
    //     // simple approach: delete all, or iterate and mark revoked
    //     return repo.deleteByUserId(userId);
    // }


    private String newToken() {
        byte[] bytes = new byte[32]; // 256-bit
        rng.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private ResponseStatusException unauthorized(String msg) {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, msg);
    }
}