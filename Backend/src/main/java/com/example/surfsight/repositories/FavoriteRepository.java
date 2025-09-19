package com.example.surfsight.repositories;

import com.example.surfsight.entities.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUserId(Long userId);
    boolean existsByUserIdAndLatitudeAndLongitude(Long userId, double latitude, double longitude);
    void deleteByUserIdAndLatitudeAndLongitude(Long userId, double latitude, double longitude);
}
