package com.example.armeniatravel.placeAndSearch.service;

import com.example.armeniatravel.placeAndSearch.model.City;

import java.util.List;

public interface CityService {
    List<City> getAllCities();
    City getCityById(Long id);
    List<City> searchCities(String query);
    City saveCity(City city);
    void deleteCity(Long id);
}
