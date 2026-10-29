package com.example.armeniatravel.placeAndSearch.controller;

import com.example.armeniatravel.placeAndSearch.model.Region;
import com.example.armeniatravel.placeAndSearch.service.RegionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Validated
public class RegionController {
    private final RegionService regionService;

    @GetMapping("/regions")
    public ResponseEntity<List<Region>> getAllRegions() {
        return ResponseEntity.ok(regionService.getAllRegions());
    }

    @GetMapping("/regions/search")
    public ResponseEntity<List<Region>> searchRegions(@RequestParam(required = false) String query) {
        return ResponseEntity.ok(regionService.searchRegions(query));
    }

    @GetMapping("/regions/{id}")
    public ResponseEntity<Region> getRegionById(@PathVariable @Positive(message = "Region id must be positive") Long id) {
        return ResponseEntity.ok(regionService.getRegionById(id));
    }

    @PostMapping("/regions")
    public ResponseEntity<Region> createRegion(@Valid @RequestBody Region region) {
        return ResponseEntity.ok(regionService.saveRegion(region));
    }

    @PutMapping("/regions/{id}")
    public ResponseEntity<Region> updateRegion(
            @PathVariable @Positive(message = "Region id must be positive") Long id,
            @Valid @RequestBody Region region) {
        return ResponseEntity.ok(regionService.updateRegion(id, region));
    }

    @DeleteMapping("/regions/{id}")
    public ResponseEntity<Void> deleteRegion(@PathVariable @Positive(message = "Region id must be positive") Long id) {
        regionService.deleteRegion(id);
        return ResponseEntity.noContent().build();
    }
}
