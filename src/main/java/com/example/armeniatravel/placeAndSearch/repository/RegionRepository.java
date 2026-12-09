package com.example.armeniatravel.placeAndSearch.repository;

import com.example.armeniatravel.placeAndSearch.model.Region;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RegionRepository extends JpaRepository<Region, Long> {
    List<Region> findByNameContainingIgnoreCaseOrNameEnContainingIgnoreCaseOrNameRuContainingIgnoreCaseOrBiggestCityContainingIgnoreCaseOrBiggestCityEnContainingIgnoreCaseOrBiggestCityRuContainingIgnoreCase(
            String name, String nameEn, String nameRu, String city, String cityEn, String cityRu
    );
}
