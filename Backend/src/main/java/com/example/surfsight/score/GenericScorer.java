package com.example.surfsight.score;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

@Primary
@Component("genericScorer")
public class GenericScorer implements QualityScorer {
    @Override
    public int score(double h, double p, double windKts, double windDeg) {
        double hPts = Math.min(1.0, h / 8.0) * 50.0;
        double pPts = Math.min(1.0, p / 14.0) * 40.0;
        double windPenalty = Math.min(1.0, windKts / 20.0) * 30.0;
        double raw = hPts + pPts - windPenalty;
        return (int)Math.max(0, Math.min(100, Math.round(raw)));
    }
}