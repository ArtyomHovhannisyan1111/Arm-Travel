package com.example.armeniatravel.placeAndSearch.controller;

import com.example.armeniatravel.placeAndSearch.dto.PlaceRequestDto;
import com.example.armeniatravel.placeAndSearch.model.Place;
import com.example.armeniatravel.placeAndSearch.service.PlaceService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/places")
@RequiredArgsConstructor
@Validated
public class PlaceController {
    private final PlaceService placeService;

    @GetMapping
    public ResponseEntity<List<Place>> getAllPlaces() {
        return ResponseEntity.ok(placeService.getAllPlaces());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Place>> searchPlaces(@RequestParam(value = "query", required = false) String query) {
        return ResponseEntity.ok(placeService.searchPlaces(query));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Place> getPlaceDetails(@PathVariable("id") @Positive(message = "Place id must be positive") Long id) {
        return ResponseEntity.ok(placeService.getPlaceById(id));
    }

    @PostMapping
    public ResponseEntity<Place> createPlace(@Valid @RequestBody PlaceRequestDto placeRequestDto) {
        Place place = new Place();
        place.setName(placeRequestDto.getName());
        place.setType(placeRequestDto.getType());
        place.setDescription(placeRequestDto.getDescription());
        place.setImageUrl(placeRequestDto.getImageUrl());
        place.setLatitude(placeRequestDto.getLatitude());
        place.setLongitude(placeRequestDto.getLongitude());
        place.setRating(placeRequestDto.getRating());
        place.setCity(placeRequestDto.getCity());
        place.setLocation(placeRequestDto.getLocation());
        return ResponseEntity.ok(placeService.savePlace(place));
    }
}
