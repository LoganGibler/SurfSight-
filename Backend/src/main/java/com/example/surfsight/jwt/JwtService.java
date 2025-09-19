package com.example.surfsight.jwt;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;


@Component
public class JwtService {

  @Value("${security.jwt.secret}")
  private String secret; 

  @Value("${security.jwt.accessMinutes:30}")
  private long accessMinutes;

  private Key key() {
    return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
  }

  public String generateAccessToken(
    String userId,
    String email
  ) {
    Instant now = Instant.now();
    return Jwts.builder()
      .setSubject(userId)
      .setIssuedAt(Date.from(now))
      .setExpiration(Date.from(now.plus(Duration.ofMinutes(accessMinutes))))
      .claim("email", email)
      .claim("typ", "access") //fake role
      .signWith(key(), SignatureAlgorithm.HS256)
      .compact();
  }

  public Jws<Claims> parse(String jwt) {
    return Jwts.parserBuilder()
      .setSigningKey(key())
      .build()
      .parseClaimsJws(jwt);
  }
}
