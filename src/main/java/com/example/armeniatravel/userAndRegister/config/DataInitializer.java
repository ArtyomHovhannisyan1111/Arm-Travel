package com.example.armeniatravel.userAndRegister.config;

import com.example.armeniatravel.placeAndSearch.model.City;
import com.example.armeniatravel.placeAndSearch.model.Place;
import com.example.armeniatravel.placeAndSearch.model.Region;
import com.example.armeniatravel.placeAndSearch.repository.CityRepository;
import com.example.armeniatravel.placeAndSearch.repository.PlaceRepository;
import com.example.armeniatravel.placeAndSearch.repository.RegionRepository;
import com.example.armeniatravel.userAndRegister.model.User;
import com.example.armeniatravel.userAndRegister.model.enums.Role;
import com.example.armeniatravel.userAndRegister.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final UserRepository userRepository;
    private final CityRepository cityRepository;
    private final RegionRepository regionRepository;
    private final PlaceRepository placeRepository;

    @Override
    public void run(String... args) {
        seedAdmin();
        seedRegions();
        seedCities();
        seedPlaces();
    }

    private void seedAdmin() {
        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@virtualtourism.com");
            admin.setPassword(com.example.armeniatravel.userAndRegister.util.PasswordUtil.hashPassword("admin123"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
        }
    }

    private void seedRegions() {
        if (regionRepository.count() == 0) {
            List<Region> regions = List.of(
                    new Region(null, "Aragatsotn", "Ashtarak", "Mountain landscapes and ancient monasteries in the central highlands.", "/images/aragatsotn.jpg", 40.89, 44.38),
                    new Region(null, "Kotayk", "Hrazdan", "Beautiful lakes, villages, and easy access to the Armenian capital.", "/images/kotayk.jpg", 40.55, 44.65),
                    new Region(null, "Syunik", "Kapan", "Amazing mountain roads, historical sites, and deep valleys.", "/images/syunik.jpg", 39.34, 46.31)
            );
            regionRepository.saveAll(regions);
        }
    }

    private void seedCities() {
        if (cityRepository.count() == 0) {
            List<City> cities = List.of(
                    new City(null, "Yerevan", "Kotayk", "The capital city with rich culture, cafés, museums, and a vibrant atmosphere.", "/images/yerevan.jpg", 40.1792, 44.4991, List.of()),
                    new City(null, "Gyumri", "Shirak", "A historic city known for its architecture, arts, and friendly locals.", "/images/gyumri.jpg", 40.786, 43.835, List.of()),
                    new City(null, "Dilijan", "Tavush", "A forest town famous for its nature, wellness resorts, and hiking trails.", "/images/dilijan.jpg", 40.744, 44.863, List.of())
            );
            cityRepository.saveAll(cities);
        }
    }

    private void seedPlaces() {
        if (placeRepository.count() == 0) {
            Place yerevan = new Place();
            yerevan.setName("Republic Square");
            yerevan.setType("Landmark");
            yerevan.setDescription("Main central square of Yerevan, known for its architecture and evening light shows.");
            yerevan.setImageUrl("/images/republic-square.jpg");
            yerevan.setLatitude(40.1772);
            yerevan.setLongitude(44.5126);
            yerevan.setCity("Yerevan");
            yerevan.setLocation("Yerevan");
            yerevan.setRating(4.8);

            Place dilijan = new Place();
            dilijan.setName("Lake Parz");
            dilijan.setType("Nature");
            dilijan.setDescription("A peaceful highland lake surrounded by pine forests and scenic trails.");
            dilijan.setImageUrl("/images/lake-parz.jpg");
            dilijan.setLatitude(40.7559);
            dilijan.setLongitude(44.8545);
            dilijan.setCity("Dilijan");
            dilijan.setLocation("Dilijan");
            dilijan.setRating(4.7);

            Place gyumri = new Place();
            gyumri.setName("Vardanants Square");
            gyumri.setType("Historic");
            gyumri.setDescription("A charming square surrounded by elegant Armenian-style buildings and cafes.");
            gyumri.setImageUrl("/images/vardanants-square.jpg");
            gyumri.setLatitude(40.7856);
            gyumri.setLongitude(43.8433);
            gyumri.setCity("Gyumri");
            gyumri.setLocation("Gyumri");
            gyumri.setRating(4.6);

            placeRepository.saveAll(List.of(yerevan, dilijan, gyumri));
        }
    }
}
