package com.example.armeniatravel.userAndRegister.service;

import com.example.armeniatravel.userAndRegister.dto.UserDataPatchDto;
import com.example.armeniatravel.userAndRegister.model.User;
import com.example.armeniatravel.userAndRegister.model.UserData;
import com.example.armeniatravel.userAndRegister.repository.UserDataRepository;
import com.example.armeniatravel.userAndRegister.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UserDataServiceTest {
    private final UserDataRepository userDataRepository = mock(UserDataRepository.class);
    private final UserRepository userRepository = mock(UserRepository.class);
    private final UserDataService userDataService = new UserDataService(
            userDataRepository,
            userRepository
    );

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setUsername("traveler");
        when(userRepository.findByUsername("traveler")).thenReturn(Optional.of(user));
        when(userDataRepository.findByUserUsername("traveler")).thenReturn(Optional.empty());
        when(userDataRepository.save(any(UserData.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void savesUserDataByKeyAndReturnsTheCompleteDocument() {
        Object trips = List.of(Map.of("id", "trip-1"));
        Map<String, Object> saved = userDataService.saveData(
                "traveler",
                new UserDataPatchDto("armtravel-trips", trips)
        );

        assertEquals(trips, saved.get("armtravel-trips"));
        verify(userDataRepository).save(any(UserData.class));
    }

    @Test
    void rejectsUnsupportedDataKeys() {
        assertThrows(IllegalArgumentException.class,
                () -> userDataService.saveData("traveler", new UserDataPatchDto("password", "unexpected")));
    }
}
