package com.example.armeniatravel.placeAndSearch.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlaceRequestDto {
    @NotBlank(message = "Place name is required")
    @Size(min = 2, max = 100, message = "Place name must be between 2 and 100 characters")
    private String name;

    @NotBlank(message = "Place type is required")
    @Size(max = 100, message = "Place type must not exceed 100 characters")
    private String type;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    private String imageUrl;

    @NotNull(message = "Latitude is required")
    @DecimalMin(value = "-90.0", message = "Latitude must be between -90 and 90")
    @DecimalMax(value = "90.0", message = "Latitude must be between -90 and 90")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    @DecimalMin(value = "-180.0", message = "Longitude must be between -180 and 180")
    @DecimalMax(value = "180.0", message = "Longitude must be between -180 and 180")
    private Double longitude;

    @DecimalMin(value = "0.0", inclusive = true, message = "Rating must be at least 0")
    @DecimalMax(value = "5.0", inclusive = true, message = "Rating must be at most 5")
    private Double rating;

    @Size(max = 100, message = "City name must not exceed 100 characters")
    private String city;

    @Size(max = 200, message = "Location must not exceed 200 characters")
    private String location;
}
