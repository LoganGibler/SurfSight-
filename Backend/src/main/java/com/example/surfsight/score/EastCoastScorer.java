package com.example.surfsight.score;

import org.springframework.stereotype.Component;

@Component("EastCoastScorer")
public class EastCoastScorer implements QualityScorer {
    @Override
    public int score(double h, double p, double windKts, double windDeg) {
        double hPts = Math.min(1.0, h / 6.0) * 45.0;
        double pPts = Math.min(1.0, p / 12.0) * 35.0;
        double windPenalty = Math.min(1.0, windKts / 18.0) * 25.0;
        double raw = hPts + pPts - windPenalty;
        return (int)Math.max(0, Math.min(100, Math.round(raw)));
    }
}