package com.example.armeniatravel.placeAndSearch.controller;

import com.example.armeniatravel.placeAndSearch.dto.CityRequestDto;
import com.example.armeniatravel.placeAndSearch.dto.CityResponseDto;
import com.example.armeniatravel.placeAndSearch.model.City;
import com.example.armeniatravel.placeAndSearch.service.CityService;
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
public class CityController {
    private final CityService cityService;

    @GetMapping("/cities")
    public ResponseEntity<List<CityResponseDto>> getAllCities() {
        return ResponseEntity.ok(cityService.getAllCities().stream().map(CityResponseDto::from).toList());
    }

    @GetMapping("/cities/summary")
    public ResponseEntity<List<CityResponseDto>> getCitySummaries() {
        return ResponseEntity.ok(cityService.getAllCities().stream().map(CityResponseDto::from).toList());
    }

    @GetMapping("/cities/search")
    public ResponseEntity<List<CityResponseDto>> searchCities(@RequestParam(required = false) String query) {
        return ResponseEntity.ok(cityService.searchCities(query).stream().map(CityResponseDto::from).toList());
    }

    @GetMapping("/cities/{id}")
    public ResponseEntity<CityResponseDto> getCityById(@PathVariable @Positive(message = "City id must be positive") Long id) {
        return ResponseEntity.ok(CityResponseDto.from(cityService.getCityById(id)));
    }

    @PostMapping("/cities")
    public ResponseEntity<City> createCity(@Valid @RequestBody CityRequestDto cityRequestDto) {
        City city = new City();
        city.setName(cityRequestDto.getName());
        city.setRegion(cityRequestDto.getRegion());
        city.setDescription(cityRequestDto.getDescription());
        city.setImagePath(cityRequestDto.getImagePath());
        city.setLatitude(cityRequestDto.getLatitude());
        city.setLongitude(cityRequestDto.getLongitude());
        return ResponseEntity.ok(cityService.saveCity(city));
    }

    @DeleteMapping("/cities/{id}")
    public ResponseEntity<Void> deleteCity(@PathVariable @Positive(message = "City id must be positive") Long id) {
        cityService.deleteCity(id);
        return ResponseEntity.noContent().build();
    }
}
