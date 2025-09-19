package com.example.surfsight.score;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

@Service
public class ScoringService {

    private final QualityScorer scorer;

    public ScoringService(@Qualifier("EastCoastScorer") QualityScorer scorer) {
        this.scorer = scorer;
    }

    public Assessment scoreHour(double h, double p, double windKts, double windDeg) {
        int s = scorer.score(h, p, windKts, windDeg);
        String label = scorer.label(s);
        return new Assessment(s, label);
    }

    public record Assessment(int score, String label) {}

    public record SurfInputs(
            double swellHeightFt,
            double swellPeriodSec,
            double windWaveHeightFt,
            double windSpeedKts,
            double windDirDeg
    ) {}

    public record SurfAssessment(
            int qualityScore,
            String qualityLabel,
            String boardRecommendation,
            String rationale
    ) {}

    public SurfAssessment assess(SurfInputs in) {
        Assessment base = scoreHour(in.swellHeightFt(), in.swellPeriodSec(), in.windSpeedKts(), in.windDirDeg());

        String board = recommendBoard(in, base.score());
        String why = String.format(
                "Score %d based on %.1fft @ %.0fs.",
                base.score(), in.swellHeightFt(), in.swellPeriodSec(), board
        );

        return new SurfAssessment(base.score(), base.label(), board, why);
    }

    private String recommendBoard(SurfInputs in, int score) {
        double h = in.swellHeightFt();
        double p = in.swellPeriodSec();
        double chop = in.windWaveHeightFt();

        if (h <= 3 && p <= 8 && chop <= 1) return "Longboard";
        if ((h <= 4 && p <= 9) || (p <= 10 && chop > 1)) return "Funboard/Fish";
        if (h >= 4 && p >= 9 && chop <= 1.5) return "Shortboard";
        if (h >= 6) return "Step-up";
        if (score >= 70) return "Shortboard";
        if (score >= 55) return "Funboard/Fish";
        return "Longboard/Paddleboard";
    }

}