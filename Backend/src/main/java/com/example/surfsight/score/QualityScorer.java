package com.example.surfsight.score;

public interface QualityScorer {
    int score(double waveHeightFt, double periodSec, double windSpeedKts, double windDirDeg);
    default String label(int score) {
        if (score >= 70) return "Excellent";
        if (score >= 55) return "Good";
        if (score >= 40) return "Fair";
        return "Poor";
    }
}
