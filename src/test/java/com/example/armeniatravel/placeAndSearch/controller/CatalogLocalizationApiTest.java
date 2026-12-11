package com.example.armeniatravel.placeAndSearch.controller;

import com.example.armeniatravel.placeAndSearch.model.City;
import com.example.armeniatravel.placeAndSearch.model.Place;
import com.example.armeniatravel.placeAndSearch.model.Region;
import com.example.armeniatravel.placeAndSearch.service.CityService;
import com.example.armeniatravel.placeAndSearch.service.PlaceService;
import com.example.armeniatravel.placeAndSearch.service.RegionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Locale;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CatalogLocalizationApiTest {
    private final RegionService regionService = mock(RegionService.class);
    private final CityService cityService = mock(CityService.class);
    private final PlaceService placeService = mock(PlaceService.class);
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(
                new RegionController(regionService),
                new CityController(cityService),
                new PlaceController(placeService)
        ).build();
    }

    @Test
    void regionsApiReturnsBothTranslationsAndSelectsTheRequestedLocale() throws Exception {
        Region region = new Region();
        region.setName("Կոտայք");
        region.setNameEn("Kotayk");
        region.setNameRu("Котайк");
        region.setBiggestCity("Հրազդան");
        region.setBiggestCityEn("Hrazdan");
        region.setBiggestCityRu("Раздан");
        region.setDescription("Հայաստանի մարզ");
        region.setDescriptionEn("A region of Armenia");
        region.setDescriptionRu("Регион Армении");
        when(regionService.getAllRegions()).thenReturn(List.of(region));

        mockMvc.perform(get("/api/regions").locale(Locale.ENGLISH))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Kotayk"))
                .andExpect(jsonPath("$[0].nameEn").value("Kotayk"))
                .andExpect(jsonPath("$[0].nameRu").value("Котайк"))
                .andExpect(jsonPath("$[0].biggestCityEn").value("Hrazdan"))
                .andExpect(jsonPath("$[0].descriptionEn").value("A region of Armenia"))
                .andExpect(jsonPath("$[0].descriptionRu").value("Регион Армении"));

        mockMvc.perform(get("/api/regions").locale(Locale.forLanguageTag("ru")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Котайк"));
    }

    @Test
    void cityApisReturnLocalizedNamesAndRegions() throws Exception {
        City city = new City();
        city.setName("Գավառ");
        city.setNameEn("Gavar");
        city.setNameRu("Гавар");
        city.setRegion("Գեղարքունիք");
        city.setRegionEn("Gegharkunik");
        city.setRegionRu("Гегаркуник");
        city.setDescription("Գեղարքունիք մարզի վարչական կենտրոնը:");
        city.setDescriptionEn("The administrative center of Gegharkunik region.");
        city.setDescriptionRu("Административный центр Гегаркуникской области.");
        when(cityService.getAllCities()).thenReturn(List.of(city));
        when(cityService.getCityById(1L)).thenReturn(city);
        when(cityService.searchCities("Gavar")).thenReturn(List.of(city));

        mockMvc.perform(get("/api/cities").locale(Locale.forLanguageTag("ru")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Гавар"))
                .andExpect(jsonPath("$[0].nameEn").value("Gavar"))
                .andExpect(jsonPath("$[0].nameRu").value("Гавар"))
                .andExpect(jsonPath("$[0].regionEn").value("Gegharkunik"))
                .andExpect(jsonPath("$[0].regionRu").value("Гегаркуник"))
                .andExpect(jsonPath("$[0].descriptionEn").value("The administrative center of Gegharkunik region."))
                .andExpect(jsonPath("$[0].descriptionRu").value("Административный центр Гегаркуникской области."));

        mockMvc.perform(get("/api/cities/1").locale(Locale.ENGLISH))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Gavar"))
                .andExpect(jsonPath("$.descriptionEn").value("The administrative center of Gegharkunik region."));

        mockMvc.perform(get("/api/cities/search").param("query", "Gavar").locale(Locale.forLanguageTag("ru")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Гавар"))
                .andExpect(jsonPath("$[0].regionRu").value("Гегаркуник"));

        mockMvc.perform(get("/api/cities/summary").locale(Locale.ENGLISH))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Gavar"))
                .andExpect(jsonPath("$[0].nameEn").value("Gavar"))
                .andExpect(jsonPath("$[0].nameRu").value("Гавар"))
                .andExpect(jsonPath("$[0].regionEn").value("Gegharkunik"))
                .andExpect(jsonPath("$[0].regionRu").value("Гегаркуник"));
    }

    @Test
    void placesApiReturnsEnglishAndRussianNameTypeAndDescription() throws Exception {
        Place place = new Place();
        place.setName("Հանրապետության հրապարակ");
        place.setNameEn("Republic Square");
        place.setNameRu("Площадь Республики");
        place.setType("հուշահամալիր");
        place.setTypeEn("Memorial complex");
        place.setTypeRu("Мемориальный комплекс");
        place.setDescription("Երևանի կենտրոնական հրապարակը:");
        place.setDescriptionEn("The central square of Yerevan.");
        place.setDescriptionRu("Центральная площадь Еревана.");
        place.setCity("Երևան");
        place.setCityEn("Yerevan");
        place.setCityRu("Ереван");
        when(placeService.getAllPlaces()).thenReturn(List.of(place));

        mockMvc.perform(get("/api/places").locale(Locale.ENGLISH))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Republic Square"))
                .andExpect(jsonPath("$[0].nameEn").value("Republic Square"))
                .andExpect(jsonPath("$[0].nameRu").value("Площадь Республики"))
                .andExpect(jsonPath("$[0].typeEn").value("Memorial complex"))
                .andExpect(jsonPath("$[0].typeRu").value("Мемориальный комплекс"))
                .andExpect(jsonPath("$[0].descriptionEn").value("The central square of Yerevan."))
                .andExpect(jsonPath("$[0].descriptionRu").value("Центральная площадь Еревана."));

        mockMvc.perform(get("/api/places").locale(Locale.forLanguageTag("ru")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Площадь Республики"))
                .andExpect(jsonPath("$[0].type").value("Мемориальный комплекс"))
                .andExpect(jsonPath("$[0].description").value("Центральная площадь Еревана."));
    }
}
