package com.example.surfsight.controllers;

import com.example.surfsight.entities.AppUser;
import com.example.surfsight.entities.Favorite;
import com.example.surfsight.repositories.FavoriteRepository;
import com.example.surfsight.repositories.UserRepository;
import java.time.OffsetDateTime;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
// @CrossOrigin(origins = { "https://d424-software-engineering-capstone-oe2a.onrender.com" }, allowCredentials = "true")
@RequestMapping("/api/favorites")
public class FavoriteController {

  private final FavoriteRepository favorites;
  private final UserRepository users;

  public FavoriteController(
      FavoriteRepository favorites,
      UserRepository users) {
    this.favorites = favorites;
    this.users = users;
  }

  public record FavoriteDto(
      Long id,
      Long userId,
      String beachName,
      double latitude,
      double longitude,
      OffsetDateTime createdAt) {
    static FavoriteDto from(Favorite f) {
      return new FavoriteDto(
          f.getId(),
          f.getUser().getId(),
          f.getBeachName(),
          f.getLatitude(),
          f.getLongitude(),
          f.getCreatedAt());
    }
  }

  public record CreateFavoriteRequest(
      Long userId,
      String beachName,
      Double latitude,
      Double longitude) {
  }

  public record UpdateFavoriteRequest(
      String beachName,
      Double latitude,
      Double longitude) {
  }

  // ---------- Create ----------
  @PostMapping
  public ResponseEntity<?> add(@RequestBody CreateFavoriteRequest req) {
    if (req == null ||
        req.userId() == null ||
        req.beachName() == null ||
        req.latitude() == null ||
        req.longitude() == null) {
      return ResponseEntity.badRequest()
          .body(
              Map.of("error", "userId, beachName, latitude, longitude are required"));
    }

    AppUser user = users
        .findById(req.userId())
        .orElseThrow(() -> new IllegalArgumentException("User not found: " + req.userId()));

    if (favorites.existsByUserIdAndLatitudeAndLongitude(
        req.userId(),
        req.latitude(),
        req.longitude())) {
      return ResponseEntity.status(409).body(
          Map.of("error", "favorite already exists for these coordinates"));
    }

    Favorite f = new Favorite();
    f.setUser(user);
    f.setBeachName(req.beachName());
    f.setLatitude(req.latitude());
    f.setLongitude(req.longitude());

    Favorite saved = favorites.save(f);
    return ResponseEntity.ok(FavoriteDto.from(saved));
  }

  @PutMapping("/{favoriteId}")
  @Transactional
  public ResponseEntity<?> update(
      @PathVariable Long favoriteId,
      @RequestBody UpdateFavoriteRequest req) {
    Favorite f = favorites
        .findById(favoriteId)
        .orElseThrow(() -> new IllegalArgumentException("Favorite not found: " + favoriteId));

    if (req.beachName() != null)
      f.setBeachName(req.beachName());
    if (req.latitude() != null)
      f.setLatitude(req.latitude());
    if (req.longitude() != null)
      f.setLongitude(req.longitude());

    try {
      Favorite saved = favorites.save(f);
      return ResponseEntity.ok(FavoriteDto.from(saved));
    } catch (DataIntegrityViolationException dup) {
      return ResponseEntity.status(409).body(
          Map.of(
              "error",
              "another favorite already exists at these coordinates for this user"));
    }
  }

  @DeleteMapping("/{favoriteId}")
  public ResponseEntity<?> delete(@PathVariable Long favoriteId) {
    if (!favorites.existsById(favoriteId)) {
      return ResponseEntity.notFound().build();
    }
    favorites.deleteById(favoriteId);
    return ResponseEntity.noContent().build();
  }

  @DeleteMapping
  public ResponseEntity<?> deleteByCoords(
      @RequestParam Long userId,
      @RequestParam double latitude,
      @RequestParam double longitude) {
    favorites.deleteByUserIdAndLatitudeAndLongitude(
        userId,
        latitude,
        longitude);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/by-user/{userId}")
  public ResponseEntity<?> listByUser(@PathVariable Long userId) {
    if (users.findById(userId).isEmpty()) {
      return ResponseEntity.status(404).body(Map.of("error", "user not found"));
    }
    var list = favorites
        .findByUserId(userId)
        .stream()
        .map(FavoriteDto::from)
        .toList();
    return ResponseEntity.ok(list);
  }
}
