package com.example.armeniatravel.placeAndSearch.model;

import com.example.armeniatravel.placeAndSearch.util.LocalizedText;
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

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(onlyExplicitlyIncluded = true)
@Entity
@Table(name = "regions")
public class Region {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    @ToString.Include
    private Long id;

    @NotBlank(message = "Region name is required")
    @Size(min = 2, max = 100, message = "Region name must be between 2 and 100 characters")
    @Column(nullable = false)
    @EqualsAndHashCode.Include
    @ToString.Include
    private String name;

    @Column(name = "name_en")
    private String nameEn;

    @Column(name = "name_ru")
    private String nameRu;

    @NotBlank(message = "Biggest city is required")
    @Column(name = "biggest_city")
    @EqualsAndHashCode.Include
    @ToString.Include
    private String biggestCity;

    @Column(name = "biggest_city_en")
    private String biggestCityEn;

    @Column(name = "biggest_city_ru")
    private String biggestCityRu;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    @Column(columnDefinition = "TEXT")
    private String description;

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

    public String getName() {
        return LocalizedText.resolve(name, nameEn, nameRu);
    }

    public String getBiggestCity() {
        return LocalizedText.resolve(biggestCity, biggestCityEn, biggestCityRu);
    }

    public String getDescription() {
        return LocalizedText.resolve(description, descriptionEn, descriptionRu);
    }
}
