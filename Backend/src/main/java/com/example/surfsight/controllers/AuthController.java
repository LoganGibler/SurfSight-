package com.example.surfsight.controllers;

import com.example.surfsight.entities.AppUser;
import com.example.surfsight.jwt.JwtService;
import com.example.surfsight.jwt.RefreshTokenService;
import com.example.surfsight.repositories.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
// import org.springframework.security.authentication.AuthenticationManager;
// import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
// import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = { "https://d424-software-engineering-capstone-oe2a.onrender.com" }, allowCredentials = "true")
@RequestMapping("/api/auth")
public class AuthController {

    // private final AuthenticationManager authManager;
    private final JwtService jwtService;
    private final RefreshTokenService refreshSvc;
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public AuthController(
            JwtService jwtService,
            RefreshTokenService refreshSvc,
            UserRepository users,
            PasswordEncoder encoder) {
        this.jwtService = jwtService;
        this.refreshSvc = refreshSvc;
        this.users = users;
        this.encoder = encoder;
    }

    public record RegisterReq(
            @Email @NotBlank String email,
            @NotBlank String password,
            @NotBlank String displayName) {
    }

    public record LoginReq(
            @Email @NotBlank String email,
            @NotBlank String password) {
    }

    public record LoginRes(
            String accessToken,
            Long userId,
            String email,
            String displayName) {
    }

    public record AccessRes(String accessToken) {
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<?> register(@RequestBody @Valid RegisterReq req) {
        var email = req.email().trim().toLowerCase();
        if (users.findByEmail(email).isPresent()) {
            return ResponseEntity.status(409).body(
                    Map.of("error", "email already in use"));
        }

        if (req.password().length() < 8) {
            return ResponseEntity.status(400).body(
                    Map.of("error", "password must be at least 8 characters"));
                
        }

        AppUser u = new AppUser();
        u.setEmail(email);
        u.setDisplayName(req.displayName());
        u.setPasswordHash(encoder.encode(req.password()));
        u = users.save(u);

        String access = jwtService.generateAccessToken(
                u.getId().toString(),
                u.getEmail());
        String refresh = refreshSvc.createTokenForUser(u.getId());

        ResponseCookie cookie = ResponseCookie.from("refresh_token", refresh)
                .httpOnly(true)
                .secure(true) 
                .sameSite("None")
                .path("/api/auth/refresh")
                .maxAge(Duration.ofDays(7))
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new LoginRes(access, u.getId(), u.getEmail(), u.getDisplayName()));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginRes> login(@RequestBody @Valid LoginReq req) {
        var email = req.email().trim().toLowerCase();
        var userOpt = users.findByEmail(email);
        if (userOpt.isEmpty() ||
                !encoder.matches(req.password(), userOpt.get().getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        var user = userOpt.get();

        String access = jwtService.generateAccessToken(
                user.getId().toString(),
                user.getEmail());
        String refresh = refreshSvc.createTokenForUser(user.getId());

        ResponseCookie cookie = ResponseCookie.from("refresh_token", refresh)
                .httpOnly(true)
                .secure(true) // TRUE in prod
                .sameSite("None")
                .path("/api/auth/refresh")
                .maxAge(Duration.ofDays(14))
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(
                        new LoginRes(
                                access,
                                user.getId(),
                                user.getEmail(),
                                user.getDisplayName()));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AccessRes> refresh(
            @CookieValue(name = "refresh_token", required = false) String refreshCookie) {
        if (refreshCookie == null || refreshCookie.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Long userId = refreshSvc.validateAndConsume(refreshCookie);
        var user = users.findById(userId).orElseThrow();

        String access = jwtService.generateAccessToken(
                user.getId().toString(),
                user.getEmail());

        String newRefresh = refreshSvc.rotate(refreshCookie, userId);
        ResponseCookie cookie = ResponseCookie.from("refresh_token", newRefresh)
                .httpOnly(true)
                .secure(true) // SET TO TRUE IN PROD
                .sameSite("None")
                .path("/api/auth/refresh")
                .maxAge(Duration.ofDays(14))
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new AccessRes(access));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = "refresh_token", required = false) String refreshCookie) {
        if (refreshCookie != null) {
            refreshSvc.revoke(refreshCookie);
        }
        ResponseCookie clear = ResponseCookie.from("refresh_token", "")
                .httpOnly(true)
                .secure(true) // CHANGE TO TRUE IN PROD
                .sameSite("None")
                .path("/api/auth/refresh")
                .maxAge(0)
                .build();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, clear.toString())
                .build();
    }
}
