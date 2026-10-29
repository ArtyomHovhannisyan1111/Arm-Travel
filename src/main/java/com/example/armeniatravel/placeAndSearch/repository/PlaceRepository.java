package com.example.armeniatravel.placeAndSearch.repository;

import com.example.armeniatravel.placeAndSearch.model.Place;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlaceRepository extends JpaRepository<Place, Long> {
    List<Place> findByNameContainingIgnoreCaseOrLocationContainingIgnoreCase(String name, String location);
}
