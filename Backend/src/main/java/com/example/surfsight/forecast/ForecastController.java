package com.example.surfsight.forecast;

import com.example.surfsight.score.AssessmentResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
// @CrossOrigin(origins = { "https://d424-software-engineering-capstone-oe2a.onrender.com" }, allowCredentials = "true")
@RequestMapping("/api/forecast")
public class ForecastController {

    private final ForecastService service;

    public ForecastController(ForecastService service) {
        this.service = service;
    }

    @GetMapping
    public Mono<ResponseEntity<String>> getForecast(@RequestParam double lat, @RequestParam("lon") double lon,
            @RequestParam(required = false) Integer days) {
        return service.getMarineForecast(lat, lon, days)
                .map(json -> ResponseEntity.ok().header("Content-Type", "application/json").body(json));
    }

    @GetMapping("/assess")
    public Mono<ResponseEntity<AssessmentResponse>> assess(@RequestParam double lat, @RequestParam("lon") double lon,
            @RequestParam(value = "hours", required = false) Integer hours) {
        return service.getAssessment(lat, lon, hours).map(ResponseEntity::ok);
    }

    @GetMapping("/overview")
    public Mono<ResponseEntity<OverviewResponse>> overview(@RequestParam double lat, @RequestParam("lon") double lon,
            @RequestParam(required = false) Integer hours) {
        return service.getOverview(lat, lon, hours).map(ResponseEntity::ok);
    }
}