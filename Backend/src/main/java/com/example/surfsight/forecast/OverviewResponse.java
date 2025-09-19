package com.example.surfsight.forecast;

import java.util.List;

public record OverviewResponse(
  Location location,
  String generatedAtIso,
  Current current,
  BestHour bestHour,
  List<DailySummary> daily,
  HourlySeries hourly
) {
  public record Location(double latitude, double longitude) {}

  public record Current(
    String timeIso,
    double swellHeightFt,
    double swellPeriodSec,
    Double windWaveHeightFt,
    int qualityScore,
    String qualityLabel,
    String boardRecommendation
  ) {}

  public record BestHour(
    String timeIso,
    double swellHeightFt,
    double swellPeriodSec,
    Double windWaveHeightFt,
    int qualityScore,
    String qualityLabel,
    String boardRecommendation
  ) {}

  public record DailySummary(
    String date,
    double minHeightFt,
    double maxHeightFt,
    double avgPeriodSec,
    String bestHourIso,
    int bestScore,
    String label
  ) {}

  public record HourlySeries(
    List<String> time,
    List<Double> swellHeightFt,
    List<Double> swellPeriodSec,
    List<Double> windWaveHeightFt,
    List<Integer> qualityScore,
    List<String> qualityLabel,
    List<String> boardRecommendation,
    List<Double> seaSurfaceTempF
  ) {}
}
