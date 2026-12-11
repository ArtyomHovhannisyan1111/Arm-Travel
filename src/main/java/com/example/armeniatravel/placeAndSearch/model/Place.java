package com.example.armeniatravel.placeAndSearch.model;

import com.example.armeniatravel.placeAndSearch.util.LocalizedText;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(onlyExplicitlyIncluded = true)
@Table(name = "places")
@Entity
public class Place {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    @ToString.Include
    private Long id;

    @NotBlank(message = "Place name is required")
    @Size(min = 2, max = 100, message = "Place name must be between 2 and 100 characters")
    @Column(nullable = false)
    @EqualsAndHashCode.Include
    @ToString.Include
    private String name;

    @NotBlank(message = "Place type is required")
    @Column(nullable = false)
    @EqualsAndHashCode.Include
    @ToString.Include
    private String type;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "name_en")
    private String nameEn;

    @Column(name = "name_ru")
    private String nameRu;

    @Column(name = "type_en")
    private String typeEn;

    @Column(name = "type_ru")
    private String typeRu;

    @Column(name = "description_en", columnDefinition = "TEXT")
    private String descriptionEn;

    @Column(name = "description_ru", columnDefinition = "TEXT")
    private String descriptionRu;

    @Column(name = "image_url")
    private String imageUrl;

    @NotNull(message = "Latitude is required")
    @Column(nullable = false)
    private Double latitude;

    @NotNull(message = "Longitude is required")
    @Column(nullable = false)
    private Double longitude;

    @DecimalMin(value = "0.0", inclusive = true, message = "Rating must be at least 0")
    @DecimalMax(value = "5.0", inclusive = true, message = "Rating must be at most 5")
    private Double rating;

    @Column(name = "city_name")
    private String city;

    @Column(name = "city_name_en")
    private String cityEn;

    @Column(name = "city_name_ru")
    private String cityRu;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "city_id")
    @JsonBackReference
    @ToString.Exclude
    private City cityEntity;

    @Column(name = "location")
    private String location;

    @Column(name = "location_en")
    private String locationEn;

    @Column(name = "location_ru")
    private String locationRu;

    public String getName() {
        return LocalizedText.resolve(name, nameEn, nameRu);
    }

    public String getType() {
        return LocalizedText.resolve(type, typeEn, typeRu);
    }

    public String getDescription() {
        return LocalizedText.resolve(description, descriptionEn, descriptionRu);
    }

    public String getCity() {
        return LocalizedText.resolve(city, cityEn, cityRu);
    }

    public String getLocation() {
        return LocalizedText.resolve(location, locationEn, locationRu);
    }
}
