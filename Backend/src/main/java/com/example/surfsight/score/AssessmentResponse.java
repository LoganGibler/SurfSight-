package com.example.surfsight.score;

public record AssessmentResponse(
        double latitude,
        double longitude,
        String bestTimeIso,
        double swellHeightFt,
        double swellPeriodSec,
        Double windWaveHeightFt,
        int qualityScore,
        String qualityLabel,
        String boardRecommendation,
        String rationale
) {}