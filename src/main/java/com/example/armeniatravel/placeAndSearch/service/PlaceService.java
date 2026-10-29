package com.example.armeniatravel.placeAndSearch.service;

import com.example.armeniatravel.placeAndSearch.model.Place;

import java.util.List;

public interface PlaceService {
    List<Place> getAllPlaces();
    Place getPlaceById(Long id);
    List<Place> searchPlaces(String query);
    Place savePlace(Place place);
    void deletePlace(Long id);
}
