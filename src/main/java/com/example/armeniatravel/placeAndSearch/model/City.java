package com.example.armeniatravel.placeAndSearch.model;

import com.example.armeniatravel.placeAndSearch.util.LocalizedText;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(onlyExplicitlyIncluded = true)
@Entity
@Table(name = "cities")
public class City {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    @ToString.Include
    private Long id;

    @NotBlank(message = "City name is required")
    @Size(min = 2, max = 100, message = "City name must be between 2 and 100 characters")
    @Column(nullable = false)
    @EqualsAndHashCode.Include
    @ToString.Include
    private String name;

    @NotBlank(message = "Region is required")
    @Column(nullable = false)
    @EqualsAndHashCode.Include
    @ToString.Include
    private String region;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "name_en")
    private String nameEn;

    @Column(name = "name_ru")
    private String nameRu;

    @Column(name = "region_en")
    private String regionEn;

    @Column(name = "region_ru")
    private String regionRu;

    @Column(name = "description_en", columnDefinition = "TEXT")
    private String descriptionEn;

    @Column(name = "description_ru", columnDefinition = "TEXT")
    private String descriptionRu;

    @Column(name = "image_path")
    private String imagePath;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    public City(Long id, String name, String region, String description, String imagePath,
                Double latitude, Double longitude, List<Place> places) {
        this.id = id;
        this.name = name;
        this.region = region;
        this.description = description;
        this.imagePath = imagePath;
        this.latitude = latitude;
        this.longitude = longitude;
        this.places = places == null ? new ArrayList<>() : places;
    }

    @OneToMany(mappedBy = "cityEntity", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonManagedReference
    @ToString.Exclude
    private List<Place> places = new ArrayList<>();

    public String getName() {
        return LocalizedText.resolve(name, nameEn, nameRu);
    }

    public String getRegion() {
        return LocalizedText.resolve(region, regionEn, regionRu);
    }

    public String getDescription() {
        return LocalizedText.resolve(description, descriptionEn, descriptionRu);
    }
}
