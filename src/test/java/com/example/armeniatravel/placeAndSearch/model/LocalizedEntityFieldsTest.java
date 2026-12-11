package com.example.armeniatravel.placeAndSearch.model;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.i18n.LocaleContextHolder;

import java.util.Locale;

import static org.junit.jupiter.api.Assertions.assertEquals;

class LocalizedEntityFieldsTest {
    @AfterEach
    void resetLocale() {
        LocaleContextHolder.resetLocaleContext();
    }

    @Test
    void placeFieldsFollowRequestLocale() {
        Place place = new Place();
        place.setName("Երևան");
        place.setNameEn("Yerevan");
        place.setNameRu("Ереван");
        place.setType("Եկեղեցի");
        place.setTypeEn("Church");
        place.setTypeRu("Церковь");
        place.setDescription("Հայաստանի մայրաքաղաքը");
        place.setDescriptionEn("The capital of Armenia");
        place.setDescriptionRu("Столица Армении");
        place.setCity("Երևան");
        place.setCityEn("Yerevan");
        place.setCityRu("Ереван");
        place.setLocation("Երևան");
        place.setLocationEn("Yerevan");
        place.setLocationRu("Ереван");

        LocaleContextHolder.setLocale(Locale.ENGLISH);
        assertEquals("Yerevan", place.getName());
        assertEquals("Church", place.getType());
        assertEquals("The capital of Armenia", place.getDescription());
        assertEquals("Yerevan", place.getCity());
        assertEquals("Yerevan", place.getLocation());

        LocaleContextHolder.setLocale(Locale.forLanguageTag("ru"));
        assertEquals("Ереван", place.getName());
        assertEquals("Церковь", place.getType());
        assertEquals("Столица Армении", place.getDescription());
        assertEquals("Ереван", place.getCity());
        assertEquals("Ереван", place.getLocation());

        LocaleContextHolder.setLocale(Locale.forLanguageTag("hy"));
        assertEquals("Երևան", place.getName());

        place.setNameRu(null);
        LocaleContextHolder.setLocale(Locale.forLanguageTag("ru"));
        assertEquals("Yerevan", place.getName());
    }

    @Test
    void cityAndRegionFieldsFollowRequestLocale() {
        City city = new City();
        city.setName("Երևան");
        city.setNameEn("Yerevan");
        city.setNameRu("Ереван");
        city.setRegion("Կոտայք");
        city.setRegionEn("Kotayk");
        city.setRegionRu("Котайк");
        city.setDescription("Հայաստանի մայրաքաղաքը");
        city.setDescriptionEn("The capital of Armenia");
        city.setDescriptionRu("Столица Армении");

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

        LocaleContextHolder.setLocale(Locale.ENGLISH);
        assertEquals("Yerevan", city.getName());
        assertEquals("Kotayk", city.getRegion());
        assertEquals("The capital of Armenia", city.getDescription());
        assertEquals("Kotayk", region.getName());
        assertEquals("Hrazdan", region.getBiggestCity());
        assertEquals("A region of Armenia", region.getDescription());
    }
}
