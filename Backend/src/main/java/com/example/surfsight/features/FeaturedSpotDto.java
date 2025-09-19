package com.example.surfsight.features;

public record FeaturedSpotDto(
        String id,
        String name,
        double latitude,
        double longitude,
        String state,
        String county,
        String notes
) {}