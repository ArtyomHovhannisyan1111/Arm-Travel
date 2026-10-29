package com.example.armeniatravel.placeAndSearch.service.impl;

import com.example.armeniatravel.placeAndSearch.model.City;
import com.example.armeniatravel.placeAndSearch.repository.CityRepository;
import com.example.armeniatravel.placeAndSearch.service.CityService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CityServiceImpl implements CityService {
    private final CityRepository cityRepository;

    @Override
    public List<City> getAllCities() {
        return cityRepository.findAll();
    }

    @Override
    public City getCityById(Long id) {
        return cityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("City not found with id: " + id));
    }

    @Override
    public List<City> searchCities(String query) {
        if (query == null || query.trim().isEmpty()) {
            return cityRepository.findAll();
        }
        return cityRepository.findByNameContainingIgnoreCaseOrRegionContainingIgnoreCase(query, query);
    }

    @Override
    public City saveCity(City city) {
        return cityRepository.save(city);
    }

    @Override
    public void deleteCity(Long id) {
        cityRepository.deleteById(id);
    }
}
