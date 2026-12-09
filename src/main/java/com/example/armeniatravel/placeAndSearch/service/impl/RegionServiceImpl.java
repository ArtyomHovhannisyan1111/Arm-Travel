package com.example.armeniatravel.placeAndSearch.service.impl;

import com.example.armeniatravel.placeAndSearch.model.Region;
import com.example.armeniatravel.placeAndSearch.repository.RegionRepository;
import com.example.armeniatravel.placeAndSearch.service.RegionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

import static java.util.Objects.requireNonNull;

@Service
@RequiredArgsConstructor
public class RegionServiceImpl implements RegionService {
    private final RegionRepository regionRepository;

    @Override
    public List<Region> getAllRegions() {
        return regionRepository.findAll();
    }

    @Override
    public Region getRegionById(Long id) {
        return regionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Region not found with id: " + id));
    }

    @Override
    public List<Region> searchRegions(String query) {
        String trimmedQuery = query == null ? "" : query.trim();
        if (trimmedQuery.isEmpty()) {
            return regionRepository.findAll();
        }
        return regionRepository.findByNameContainingIgnoreCaseOrNameEnContainingIgnoreCaseOrNameRuContainingIgnoreCaseOrBiggestCityContainingIgnoreCaseOrBiggestCityEnContainingIgnoreCaseOrBiggestCityRuContainingIgnoreCase(
                trimmedQuery, trimmedQuery, trimmedQuery, trimmedQuery, trimmedQuery, trimmedQuery
        );
    }

    @Override
    public Region saveRegion(Region region) {
        validateRegion(region);
        return regionRepository.save(region);
    }

    @Override
    public Region updateRegion(Long id, Region region) {
        if (id == null || id <= 0) {
            throw new RuntimeException("Region id must be positive");
        }
        Region existingRegion = getRegionById(id);
        requireNonNull(region, "Region cannot be null");

        validateRegion(region);

        existingRegion.setName(region.getName() == null ? existingRegion.getName() : region.getName().trim());
        existingRegion.setNameEn(region.getNameEn() == null ? existingRegion.getNameEn() : region.getNameEn().trim());
        existingRegion.setNameRu(region.getNameRu() == null ? existingRegion.getNameRu() : region.getNameRu().trim());
        existingRegion.setBiggestCity(region.getBiggestCity() == null ? existingRegion.getBiggestCity() : region.getBiggestCity().trim());
        existingRegion.setBiggestCityEn(region.getBiggestCityEn() == null ? existingRegion.getBiggestCityEn() : region.getBiggestCityEn().trim());
        existingRegion.setBiggestCityRu(region.getBiggestCityRu() == null ? existingRegion.getBiggestCityRu() : region.getBiggestCityRu().trim());
        existingRegion.setDescription(region.getDescription() == null ? existingRegion.getDescription() : region.getDescription().trim());
        existingRegion.setDescriptionEn(region.getDescriptionEn() == null ? existingRegion.getDescriptionEn() : region.getDescriptionEn().trim());
        existingRegion.setDescriptionRu(region.getDescriptionRu() == null ? existingRegion.getDescriptionRu() : region.getDescriptionRu().trim());
        existingRegion.setImagePath(region.getImagePath() == null ? existingRegion.getImagePath() : region.getImagePath().trim());
        existingRegion.setLatitude(region.getLatitude() == null ? existingRegion.getLatitude() : region.getLatitude());
        existingRegion.setLongitude(region.getLongitude() == null ? existingRegion.getLongitude() : region.getLongitude());

        return regionRepository.save(existingRegion);
    }

    @Override
    public void deleteRegion(Long id) {
        if (id == null || id <= 0) {
            throw new RuntimeException("Region id must be positive");
        }
        if (!regionRepository.existsById(id)) {
            throw new RuntimeException("Region not found with id: " + id);
        }
        regionRepository.deleteById(id);
    }

    private void validateRegion(Region region) {
        if (region == null) {
            throw new RuntimeException("Region cannot be null");
        }
        if (region.getName() == null || region.getName().trim().isEmpty()) {
            throw new RuntimeException("Region name is required");
        }
        if (region.getBiggestCity() == null || region.getBiggestCity().trim().isEmpty()) {
            throw new RuntimeException("Biggest city is required");
        }
        if (region.getLatitude() == null) {
            throw new RuntimeException("Latitude is required");
        }
        if (region.getLongitude() == null) {
            throw new RuntimeException("Longitude is required");
        }
    }
}
