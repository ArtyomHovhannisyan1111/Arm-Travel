package com.example.armeniatravel.placeAndSearch.service.impl;


import com.example.armeniatravel.placeAndSearch.model.Place;
import com.example.armeniatravel.placeAndSearch.repository.PlaceRepository;
import com.example.armeniatravel.placeAndSearch.service.PlaceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlaceServiceImpl implements PlaceService {

    private final PlaceRepository placeRepository;

    @Override
    public List<Place> getAllPlaces() {
        return placeRepository.findAll();
    }

    @Override
    public Place getPlaceById(Long id) {
        return placeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Place not found with id: " + id));
    }

    @Override
    public List<Place> searchPlaces(String query) {
        if (query == null || query.trim().isEmpty()) {
            return placeRepository.findAll();
        }
        return placeRepository.findByNameContainingIgnoreCaseOrLocationContainingIgnoreCase(query, query);
    }

    @Override
    public Place savePlace(Place place) {
        return placeRepository.save(place);
    }

    @Override
    public void deletePlace(Long id) {
        placeRepository.deleteById(id);
    }
}