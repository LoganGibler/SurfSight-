package com.example.surfsight.features;

import java.util.List;
// import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
// @CrossOrigin(origins = { "https://d424-software-engineering-capstone-oe2a.onrender.com" }, allowCredentials = "true")
@RequestMapping("/api/featuredSpots")
public class FeaturedSpotsController {

  private static final List<FeaturedSpotDto> SPOTS = List.of(
      new FeaturedSpotDto(
          "cocoa-beach",
          "Cocoa Beach (Pier Area)",
          28.3200,
          -80.5600,
          "FL",
          "Brevard",
          null),
      new FeaturedSpotDto(
          "satellite-beach",
          "Satellite Beach",
          28.1760,
          -80.5900,
          "FL",
          "Brevard",
          null),
      new FeaturedSpotDto(
          "melbourne-beach",
          "Melbourne Beach",
          28.0680,
          -80.5600,
          "FL",
          "Brevard",
          null),
      new FeaturedSpotDto(
          "sebastian-inlet",
          "Sebastian Inlet (North Jetty)",
          27.8600,
          -80.4460,
          "FL",
          "Brevard",
          null),
      new FeaturedSpotDto(
          "vero-beach",
          "Vero Beach",
          27.6380,
          -80.3570,
          "FL",
          "Indian River",
          null),
      new FeaturedSpotDto(
          "fort-pierce-inlet",
          "Fort Pierce Inlet",
          27.4820,
          -80.2960,
          "FL",
          "St. Lucie",
          null),
      new FeaturedSpotDto(
          "jupiter-inlet",
          "Jupiter Inlet",
          26.9480,
          -80.0740,
          "FL",
          "Palm Beach",
          null),
      new FeaturedSpotDto(
          "delray-beach",
          "Delray Beach",
          26.4610,
          -80.0590,
          "FL",
          "Palm Beach",
          null),
      new FeaturedSpotDto(
          "deerfield-beach",
          "Deerfield Beach",
          26.3180,
          -80.0770,
          "FL",
          "Broward",
          null),
      new FeaturedSpotDto(
          "pompano-beach",
          "Pompano Beach",
          26.2370,
          -80.0900,
          "FL",
          "Broward",
          null),
      new FeaturedSpotDto(
          "palm-beach-lw",
          "Lake Worth / Palm Beach",
          26.6100,
          -80.0300,
          "FL",
          "Palm Beach",
          null),
      new FeaturedSpotDto(
          "hobe-sound",
          "Hobe Sound Beach",
          27.0590,
          -80.1280,
          "FL",
          "Martin",
          null),
      new FeaturedSpotDto(
          "new-smyrna",
          "New Smyrna Beach (Inlet)",
          29.0300,
          -80.9000,
          "FL",
          "Volusia",
          null),
      new FeaturedSpotDto(
          "daytona",
          "Daytona Beach",
          29.2100,
          -80.9990,
          "FL",
          "Volusia",
          null),
      new FeaturedSpotDto(
          "st-augustine",
          "St. Augustine Beach",
          29.8570,
          -81.2650,
          "FL",
          "St. Johns",
          null),
      new FeaturedSpotDto(
          "flagler",
          "Flagler Beach Pier",
          29.4740,
          -81.1270,
          "FL",
          "Flagler",
          null),
      new FeaturedSpotDto(
          "jax-beach",
          "Jacksonville Beach Pier",
          30.2860,
          -81.3920,
          "FL",
          "Duval",
          null));

  @GetMapping("/featured")
  public List<FeaturedSpotDto> featured() {
    return SPOTS;
  }

  @GetMapping("/search")
  public List<FeaturedSpotDto> search(@RequestParam String q) {
    String s = q.toLowerCase();
    return SPOTS.stream()
        .filter(
            x -> x.name().toLowerCase().contains(s) ||
                x.county().toLowerCase().contains(s) ||
                x.state().toLowerCase().contains(s))
        .limit(50)
        .toList();
  }
}
