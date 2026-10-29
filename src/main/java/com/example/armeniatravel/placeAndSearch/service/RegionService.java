package com.example.armeniatravel.placeAndSearch.service;

import com.example.armeniatravel.placeAndSearch.model.Region;

import java.util.List;

public interface RegionService {
    List<Region> getAllRegions();
    Region getRegionById(Long id);
    List<Region> searchRegions(String query);
    Region saveRegion(Region region);
    Region updateRegion(Long id, Region region);
    void deleteRegion(Long id);
}
