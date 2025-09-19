package com.example.surfsight.controllers;

import com.example.surfsight.forecast.ForecastService;
import com.example.surfsight.forecast.OverviewResponse.*;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
// @CrossOrigin(origins = { "https://d424-software-engineering-capstone-oe2a.onrender.com" }, allowCredentials = "true")
@RequestMapping("/api/reports")
public class ReportController {

    private final ForecastService forecastService;

    public ReportController(ForecastService forecastService) {
        this.forecastService = forecastService;
    }

    /**
     * CSV report built from OverviewResponse
     * Sections:
     * - Title + GeneratedAt + Location
     * - Current / BestHour rows
     * - Daily Summary table
     * - Hourly Series table
     */
    @GetMapping(value = "/overview.csv", produces = "text/csv")
    public Mono<ResponseEntity<byte[]>> overviewCsv(
            @RequestParam double lat,
            @RequestParam double lon,
            @RequestParam(defaultValue = "24") int hours) {
        return forecastService.getOverview(lat, lon, hours)
                .map(o -> {
                    StringBuilder sb = new StringBuilder();

                    // ----- Header / Meta -----
                    row(sb, "SurfSight Overview Report");
                    row(sb, "GeneratedAt", nz(o.generatedAtIso(), nowIso()));
                    Location loc = o.location();
                    row(sb, "Location",
                            loc != null ? loc.latitude() : lat,
                            loc != null ? loc.longitude() : lon);
                    row(sb);

                    // ----- Current & BestHour -----
                    row(sb, "Section", "TimeIso", "SwellHeightFt", "SwellPeriodSec",
                            "WindWaveHeightFt", "QualityScore", "QualityLabel", "BoardRecommendation");

                    Current cur = o.current();
                    if (cur != null) {
                        row(sb, "Current",
                                cur.timeIso(),
                                cur.swellHeightFt(),
                                cur.swellPeriodSec(),
                                n(cur.windWaveHeightFt()),
                                cur.qualityScore(),
                                cur.qualityLabel(),
                                cur.boardRecommendation());
                    }

                    BestHour bh = o.bestHour();
                    if (bh != null) {
                        row(sb, "BestHour",
                                bh.timeIso(),
                                bh.swellHeightFt(),
                                bh.swellPeriodSec(),
                                n(bh.windWaveHeightFt()),
                                bh.qualityScore(),
                                bh.qualityLabel(),
                                bh.boardRecommendation());
                    }
                    row(sb); // blank

                    // ----- Daily Summary -----
                    List<DailySummary> daily = o.daily();
                    if (daily != null && !daily.isEmpty()) {
                        row(sb, "Daily Summary");
                        row(sb, "Date", "MinHeightFt", "MaxHeightFt", "AvgPeriodSec", "BestHourIso", "BestScore",
                                "Label");
                        for (DailySummary d : daily) {
                            row(sb,
                                    d.date(),
                                    d.minHeightFt(),
                                    d.maxHeightFt(),
                                    d.avgPeriodSec(),
                                    d.bestHourIso(),
                                    d.bestScore(),
                                    d.label());
                        }
                        row(sb); // blank
                    }

                    // ----- Hourly Series -----
                    HourlySeries h = o.hourly();
                    if (h != null && h.time() != null && !h.time().isEmpty()) {
                        row(sb, "Hourly Series");
                        row(sb, "TimeIso", "SwellHeightFt", "SwellPeriodSec", "WindWaveHeightFt",
                                "QualityScore", "QualityLabel", "BoardRecommendation", "SeaSurfaceTempF");

                        int n = minLen(
                                h.time(),
                                h.swellHeightFt(),
                                h.swellPeriodSec(),
                                h.windWaveHeightFt(),
                                h.qualityScore(),
                                h.qualityLabel(),
                                h.boardRecommendation(),
                                h.seaSurfaceTempF());

                        for (int i = 0; i < n; i++) {
                            row(sb,
                                    get(h.time(), i),
                                    get(h.swellHeightFt(), i),
                                    get(h.swellPeriodSec(), i),
                                    n(get(h.windWaveHeightFt(), i)),
                                    get(h.qualityScore(), i),
                                    get(h.qualityLabel(), i),
                                    get(h.boardRecommendation(), i),
                                    get(h.seaSurfaceTempF(), i));
                        }
                    }

                    byte[] body = sb.toString().getBytes(StandardCharsets.UTF_8);
                    String fileName = String.format(
                            "overview_%s_%.4f_%.4f.csv",
                            sanitizeTs(nz(o.generatedAtIso(), nowIso())),
                            (loc != null ? loc.latitude() : lat),
                            (loc != null ? loc.longitude() : lon));

                    return ResponseEntity.ok()
                            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                            .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                            .body(body);
                });
    }

    private static void row(StringBuilder sb, Object... values) {
        if (values == null || values.length == 0) {
            sb.append("\n");
            return;
        }
        for (int i = 0; i < values.length; i++) {
            if (i > 0)
                sb.append(",");
            sb.append(csv(values[i]));
        }
        sb.append("\n");
    }

    private static String csv(Object v) {
        if (v == null)
            return "";
        String s = String.valueOf(v);
        if (s.contains("\""))
            s = s.replace("\"", "\"\"");
        if (s.contains(",") || s.contains("\n") || s.contains("\r"))
            s = "\"" + s + "\"";
        return s;
    }

    private static Object n(Double d) {
        return d == null ? "" : d;
    }

    private static String nz(String s, String fallback) {
        return (s == null || s.isBlank()) ? fallback : s;
    }

    private static String nowIso() {
        return OffsetDateTime.now().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
    }

    private static String sanitizeTs(String iso) {
        return iso.replaceAll("[:T\\-\\.Z]", "");
    }

    private static int minLen(List<?>... lists) {
        int min = Integer.MAX_VALUE;
        for (List<?> l : lists) {
            if (l == null)
                return 0;
            min = Math.min(min, l.size());
        }
        return min == Integer.MAX_VALUE ? 0 : min;
    }

    private static <T> T get(List<T> list, int idx) {
        return (list != null && idx >= 0 && idx < list.size()) ? list.get(idx) : null;
    }
}