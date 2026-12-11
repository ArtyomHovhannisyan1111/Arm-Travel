package com.example.armeniatravel.placeAndSearch.dto;

import com.example.armeniatravel.placeAndSearch.model.City;

public record CityResponseDto(
        Long id,
        String name,
        String nameEn,
        String nameRu,
        String region,
        String regionEn,
        String regionRu,
        String description,
        String descriptionEn,
        String descriptionRu,
        String imagePath,
        Double latitude,
        Double longitude
) {
    public static CityResponseDto from(City city) {
        return new CityResponseDto(
                city.getId(),
                city.getName(),
                city.getNameEn(),
                city.getNameRu(),
                city.getRegion(),
                city.getRegionEn(),
                city.getRegionRu(),
                city.getDescription(),
                city.getDescriptionEn(),
                city.getDescriptionRu(),
                city.getImagePath(),
                city.getLatitude(),
                city.getLongitude()
        );
    }
}
