package com.example.armeniatravel.userAndRegister.service;

import com.example.armeniatravel.userAndRegister.dto.UserDataPatchDto;
import com.example.armeniatravel.userAndRegister.model.User;
import com.example.armeniatravel.userAndRegister.model.UserData;
import com.example.armeniatravel.userAndRegister.repository.UserDataRepository;
import com.example.armeniatravel.userAndRegister.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserDataService {
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private static final TypeReference<Map<String, Object>> USER_DATA_TYPE = new TypeReference<>() {};
    private static final Set<String> ALLOWED_KEYS = Set.of(
            "armtravel-language",
            "armtravel-theme",
            "armtravel-reduced-motion",
            "armtravel-search-history",
            "armtravel-favorites",
            "armtravel-trips",
            "armtravel-profile"
    );

    private final UserDataRepository userDataRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getData(String username) {
        return userDataRepository.findByUserUsername(username)
                .map(UserData::getDataJson)
                .map(this::readData)
                .orElseGet(HashMap::new);
    }

    @Transactional
    public Map<String, Object> saveData(String username, UserDataPatchDto patch) {
        if (!ALLOWED_KEYS.contains(patch.key())) {
            throw new IllegalArgumentException("Unsupported user data key.");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found."));
        UserData userData = userDataRepository.findByUserUsername(username)
                .orElseGet(() -> {
                    UserData created = new UserData();
                    created.setUser(user);
                    return created;
                });

        Map<String, Object> data = new HashMap<>(readData(userData.getDataJson()));
        data.put(patch.key(), patch.value());
        try {
            userData.setDataJson(OBJECT_MAPPER.writeValueAsString(data));
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialize user data.", exception);
        }
        userDataRepository.save(userData);
        return data;
    }

    private Map<String, Object> readData(String json) {
        try {
            Map<String, Object> parsed = OBJECT_MAPPER.readValue(json, USER_DATA_TYPE);
            if (parsed == null) {
                throw new IllegalStateException("Stored user data must be a JSON object.");
            }
            return parsed;
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Stored user data is not valid JSON.", exception);
        }
    }
}
