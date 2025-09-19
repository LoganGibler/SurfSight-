package com.example.surfsight.forecast;

import com.example.surfsight.forecast.OverviewResponse.*;
import com.example.surfsight.score.AssessmentResponse;
import com.example.surfsight.score.ScoringService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
public class ForecastService {

  private final WebClient marineClient;
  private final WebClient weatherClient;
  private final String timezone;
  private final ObjectMapper objectMapper = new ObjectMapper();
  private final ScoringService scoring;

  public ForecastService(
    @Qualifier("marineWebClient") WebClient marineWebClient,
    @Qualifier("weatherWebClient") WebClient weatherWebClient,
    @Value("${surfsight.timezone:auto}") String timezone,
    ScoringService scoring
  ) {
    this.marineClient = marineWebClient;
    this.weatherClient = weatherWebClient; 
    this.timezone = timezone;
    this.scoring = scoring;
  }

  private Mono<JsonNode> fetchMarine(double lat, double lon, int days) {
    return marineClient
      .get()
      .uri(uri ->
        uri
          .path("/marine")
          .queryParam("latitude", lat)
          .queryParam("longitude", lon)
          .queryParam(
            "hourly",
            String.join(
              ",",
              "wave_height",
              "wave_direction",
              "wave_period",
              "wind_wave_height",
              "wind_wave_direction",
              "wind_wave_period",
              "swell_wave_height",
              "swell_wave_direction",
              "swell_wave_period",
              "sea_surface_temperature"
            )
          )
          .queryParam("forecast_days", Math.min(Math.max(days, 1), 7))
          .queryParam("timezone", timezone)
          .build()
      )
      .retrieve()
      .bodyToMono(String.class)
      .map(this::readJson);
  }

  private Mono<JsonNode> fetchWeather(double lat, double lon, int days) {
    return weatherClient
      .get()
      .uri(uri ->
        uri
          .path("/forecast")
          .queryParam("latitude", lat)
          .queryParam("longitude", lon)
          .queryParam("hourly", "wind_speed_10m,wind_direction_10m")
          .queryParam("windspeed_unit", "kn")
          .queryParam("forecast_days", Math.min(Math.max(days, 1), 7))
          .queryParam("timezone", timezone)
          .build()
      )
      .retrieve()
      .bodyToMono(String.class)
      .map(this::readJson);
  }

  private JsonNode readJson(String s) {
    try {
      return objectMapper.readTree(s);
    } catch (Exception e) {
      throw new RuntimeException("JSON parse error", e);
    }
  }

  public Mono<String> getMarineForecast(
    double lat,
    double lon,
    Integer forecastDays
  ) {
    int days = (forecastDays == null || forecastDays < 1 || forecastDays > 7)
      ? 3
      : forecastDays;

    return marineClient
      .get()
      .uri(uri ->
        uri
          .path("/marine")
          .queryParam("latitude", lat)
          .queryParam("longitude", lon)
          .queryParam(
            "hourly",
            String.join(
              ",",
              "wave_height",
              "wave_direction",
              "wave_period",
              "wind_wave_height",
              "wind_wave_direction",
              "wind_wave_period",
              "swell_wave_height",
              "swell_wave_direction",
              "swell_wave_period"
            )
          )
          .queryParam("forecast_days", days)
          .queryParam("timezone", timezone)
          .build()
      )
      .retrieve()
      .bodyToMono(String.class);
  }

  public Mono<AssessmentResponse> getAssessment(
    double lat,
    double lon,
    Integer hoursToScan
  ) {
    int scan = (hoursToScan == null || hoursToScan < 1 || hoursToScan > 72)
      ? 24
      : hoursToScan;
    int daysNeeded = Math.min((int) Math.ceil(scan / 24.0), 7);

    return Mono.zip(
      fetchMarine(lat, lon, daysNeeded),
      fetchWeather(lat, lon, daysNeeded)
    ).flatMap(tuple -> {
      try {
        JsonNode marine = tuple.getT1();
        JsonNode weather = tuple.getT2();

        JsonNode mh = marine.path("hourly");
        if (mh.isMissingNode()) return Mono.error(
          new IllegalStateException("marine.hourly missing")
        );

        // Marine arrays
        List<String> times = toList(mh.path("time"));
        List<Double> swellH = toListD(mh.path("swell_wave_height"));
        List<Double> swellP = toListD(mh.path("swell_wave_period"));
        List<Double> windWave = toListD(mh.path("wind_wave_height"));
        var sstC = toListD(mh.path("sea_surface_temperature"));
        // Weather arrays
        JsonNode wh = weather.path("hourly");
        if (wh.isMissingNode()) return Mono.error(
          new IllegalStateException("weather.hourly missing")
        );
        List<String> wt = toList(wh.path("time"));
        List<Double> windKts = toListD(wh.path("wind_speed_10m"));
        List<Double> windDir = toListD(wh.path("wind_direction_10m"));

        var windByTime = new HashMap<String, double[]>();
        for (int i = 0; i < wt.size(); i++) {
          Double s = get(windKts, i);
          Double d = get(windDir, i);
          if (s != null || d != null) windByTime.put(
            wt.get(i),
            new double[] {
              s == null ? Double.NaN : s,
              d == null ? Double.NaN : d,
            }
          );
        }

        int limit = Math.min(scan, times.size());
        int bestIdx = -1, bestScore = -1;
        ScoringService.SurfAssessment bestAssess = null;

        for (int i = 0; i < limit; i++) {
          Double shM = get(swellH, i);
          Double spS = get(swellP, i);
          if (shM == null || spS == null) continue;

          double shFt = shM * 3.28084;
          Double wwFt = windWave != null
            ? safeMul(get(windWave, i), 3.28084)
            : null;

          double[] wind = windByTime.getOrDefault(times.get(i), null);
          Double wKts = wind == null || Double.isNaN(wind[0]) ? null : wind[0];
          Double wDir = wind == null || Double.isNaN(wind[1]) ? null : wind[1];

          var inputs = new ScoringService.SurfInputs(
            shFt,
            spS,
            wwFt,
            wKts,
            wDir
          );
          var assess = scoring.assess(inputs);

          if (assess.qualityScore() > bestScore) {
            bestScore = assess.qualityScore();
            bestIdx = i;
            bestAssess = assess;
          }
        }

        if (bestIdx < 0 || bestAssess == null) {
          return Mono.error(
            new IllegalStateException("No assessable hours in forecast")
          );
        }

        var dto = new AssessmentResponse(
          lat,
          lon,
          times.get(bestIdx),
          toFeetNullable(get(swellH, bestIdx)) == null
            ? 0.0
            : toFeetNullable(get(swellH, bestIdx)),
          get(swellP, bestIdx) == null ? 0.0 : get(swellP, bestIdx),
          toFeetNullable(get(windWave, bestIdx)),
          bestAssess.qualityScore(),
          bestAssess.qualityLabel(),
          bestAssess.boardRecommendation(),
          bestAssess.rationale()
        );
        return Mono.just(dto);
      } catch (Exception e) {
        return Mono.error(e);
      }
    });
  }

  public Mono<OverviewResponse> getOverview(
    double lat,
    double lon,
    Integer hoursToScan
  ) {
    int scan = (hoursToScan == null || hoursToScan < 1 || hoursToScan > 168)
      ? 168
      : hoursToScan;
    int daysNeeded = Math.min((int) Math.ceil(scan / 24.0), 7);

    return Mono.zip(
      fetchMarine(lat, lon, daysNeeded),
      fetchWeather(lat, lon, daysNeeded)
    ).flatMap(tuple -> {
      try {
        JsonNode marine = tuple.getT1();
        JsonNode weather = tuple.getT2();

        var mh = marine.path("hourly");
        if (mh.isMissingNode()) return Mono.error(
          new IllegalStateException("marine.hourly missing")
        );

        var time = toList(mh.path("time"));
        var swellH = toListD(mh.path("swell_wave_height"));
        var swellP = toListD(mh.path("swell_wave_period"));
        var windWH = toListD(mh.path("wind_wave_height"));

        var wh = weather.path("hourly");
        if (wh.isMissingNode()) return Mono.error(
          new IllegalStateException("weather.hourly missing")
        );
        var wTime = toList(wh.path("time"));
        var windKts = toListD(wh.path("wind_speed_10m"));
        var windDir = toListD(wh.path("wind_direction_10m"));

        // Build time -> wind lookup
        var windByTime = new HashMap<String, double[]>();
        for (int i = 0; i < wTime.size(); i++) {
          Double s = get(windKts, i), d = get(windDir, i);
          if (s != null || d != null) {
            windByTime.put(
              wTime.get(i),
              new double[] {
                s == null ? Double.NaN : s,
                d == null ? Double.NaN : d,
              }
            );
          }
        }

        int limit = Math.min(scan, time.size());
        if (limit == 0) return Mono.error(
          new IllegalStateException("no hours returned")
        );

        var qScores = new ArrayList<Integer>(limit);
        var qLabels = new ArrayList<String>(limit);
        var boards = new ArrayList<String>(limit);
        var sstC = toListD(mh.path("sea_surface_temperature"));

        int bestIdx = -1, bestScore = -1;
        ScoringService.SurfAssessment bestAssess = null;
        Map<String, DailyBuilder> days = new HashMap<>();

        for (int i = 0; i < limit; i++) {
          Double shM = get(swellH, i);
          Double spS = get(swellP, i);
          Double wwM = get(windWH, i);
          double shFt = toFeet(shM == null ? 0.0 : shM);
          double sp = spS == null ? 0.0 : spS;
          Double wwFt = wwM == null ? null : toFeet(wwM);

          double[] w = windByTime.get(time.get(i));
          Double wK = (w == null || Double.isNaN(w[0])) ? null : w[0];
          Double wD = (w == null || Double.isNaN(w[1])) ? null : w[1];

          var inputs = new ScoringService.SurfInputs(shFt, sp, wwFt, wK, wD);
          var assess = scoring.assess(inputs);

          qScores.add(assess.qualityScore());
          qLabels.add(assess.qualityLabel());
          boards.add(assess.boardRecommendation());

          if (assess.qualityScore() > bestScore) {
            bestScore = assess.qualityScore();
            bestIdx = i;
            bestAssess = assess;
          }

          String dayKey = time.get(i).substring(0, 10);
          days
            .computeIfAbsent(dayKey, k -> new DailyBuilder())
            .accept(i, shFt, sp, assess.qualityScore(), assess.qualityLabel());
        }

        int currentIdx = 0;
        var current = new Current(
          time.get(currentIdx),
          toFeet(getOrZero(swellH, currentIdx)),
          getOrZero(swellP, currentIdx),
          toFeetNullable(get(windWH, currentIdx)),
          qScores.get(currentIdx),
          qLabels.get(currentIdx),
          boards.get(currentIdx)
        );

        var best = new BestHour(
          time.get(bestIdx),
          toFeet(getOrZero(swellH, bestIdx)),
          getOrZero(swellP, bestIdx),
          toFeetNullable(get(windWH, bestIdx)),
          bestAssess.qualityScore(),
          bestAssess.qualityLabel(),
          bestAssess.boardRecommendation()
        );

        var dayKeys = new ArrayList<>(days.keySet());
        dayKeys.sort(String::compareTo);
        var daily = new ArrayList<OverviewResponse.DailySummary>(
          dayKeys.size()
        );
        for (var k : dayKeys) daily.add(days.get(k).build(k, time, qLabels));

        var series = new HourlySeries(
          time.subList(0, limit),
          toFeetList(swellH, limit),
          subListOrNull(swellP, limit),
          toFeetListNullable(windWH, limit),
          qScores,
          qLabels,
          boards,
          toFListNullable(sstC, limit)
        );

        var out = new OverviewResponse(
          new Location(lat, lon),
          OffsetDateTime.now().toString(),
          current,
          best,
          daily,
          series
        );
        return Mono.just(out);
      } catch (Exception e) {
        return Mono.error(e);
      }
    });
  }

  // Helpers

  private static List<String> toList(JsonNode node) {
    List<String> out = new ArrayList<>();
    if (node != null && node.isArray()) node.forEach(n -> out.add(n.asText()));
    return out;
  }

  private static List<Double> toListD(JsonNode node) {
    if (node == null || !node.isArray()) return null;
    List<Double> out = new ArrayList<>();
    node.forEach(n -> out.add(n.isNull() ? null : n.asDouble()));
    return out;
  }

  private static Double get(List<Double> list, int idx) {
    if (list == null || idx < 0 || idx >= list.size()) return null;
    return list.get(idx);
  }

  private static Double safeMul(Double v, double k) {
    return v == null ? null : v * k;
  }

  private static double toFeet(double meters) {
    return meters * 3.28084;
  }

  private static Double toFeetNullable(Double meters) {
    return meters == null ? null : meters * 3.28084;
  }

  private static double getOrZero(List<Double> list, int idx) {
    var v = get(list, idx);
    return v == null ? 0.0 : v;
  }

  private static List<Double> toFeetList(List<Double> meters, int limit) {
    var out = new ArrayList<Double>(limit);
    for (int i = 0; i < limit; i++) out.add(toFeet(getOrZero(meters, i)));
    return out;
  }

  private static List<Double> toFeetListNullable(
    List<Double> meters,
    int limit
  ) {
    var out = new ArrayList<Double>(limit);
    for (int i = 0; i < limit; i++) out.add(toFeetNullable(get(meters, i)));
    return out;
  }

  private static <T> List<T> subListOrNull(List<T> list, int limit) {
    if (list == null) return null;
    return list.subList(0, Math.min(limit, list.size()));
  }

  private static class DailyBuilder {

    double minH = Double.POSITIVE_INFINITY;
    double maxH = Double.NEGATIVE_INFINITY;
    double sumP = 0.0;
    int count = 0;
    int bestIdx = -1;
    int bestScore = -1;

    void accept(int idx, double hFt, double pSec, int score, String label) {
      minH = Math.min(minH, hFt);
      maxH = Math.max(maxH, hFt);
      sumP += pSec;
      count++;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    }

    OverviewResponse.DailySummary build(
      String dateKey,
      List<String> time,
      List<String> labels
    ) {
      double avgP = count == 0 ? 0.0 : (sumP / count);
      String bestTime = bestIdx >= 0 ? time.get(bestIdx) : null;
      String label = bestIdx >= 0 ? labels.get(bestIdx) : "Poor";
      double safeMin = Double.isInfinite(minH) ? 0.0 : minH;
      double safeMax = Double.isInfinite(maxH) ? 0.0 : maxH;
      int safeBest = Math.max(bestScore, 0);
      return new OverviewResponse.DailySummary(
        dateKey,
        safeMin,
        safeMax,
        avgP,
        bestTime,
        safeBest,
        label
      );
    }
  }

  private static double cToF(double c) {
    return ((c * 9.0) / 5.0) + 32.0;
  }

  private static Double cToFNullable(Double c) {
    return c == null ? null : cToF(c);
  }

  private static List<Double> toFListNullable(List<Double> celsius, int limit) {
    var out = new ArrayList<Double>(limit);
    for (int i = 0; i < limit; i++) {
      out.add(cToFNullable(get(celsius, i)));
    }
    return out;
  }
}
