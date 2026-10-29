package com.example.armeniatravel.placeAndSearch.controller;

import com.example.armeniatravel.placeAndSearch.model.Place;
import com.example.armeniatravel.placeAndSearch.service.PlaceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RequestMapping("/api")
@RestController
@RequiredArgsConstructor
public class HomeController {
    private final PlaceService placeService;

    @GetMapping("/home")
    public ResponseEntity<List<Place>> getHomePageData() {
        return ResponseEntity.ok(placeService.getAllPlaces());
    }
}
