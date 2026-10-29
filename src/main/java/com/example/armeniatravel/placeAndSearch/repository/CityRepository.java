package com.example.armeniatravel.placeAndSearch.repository;

import com.example.armeniatravel.placeAndSearch.model.City;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CityRepository extends JpaRepository<City, Long> {
    List<City> findByNameContainingIgnoreCaseOrRegionContainingIgnoreCase(String name, String region);
}
