package com.example.armeniatravel.userAndRegister.controller;

import com.example.armeniatravel.userAndRegister.dto.UserDataPatchDto;
import com.example.armeniatravel.userAndRegister.service.UserDataService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UserDataControllerTest {
    private final UserDataService userDataService = mock(UserDataService.class);
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new UserDataController(userDataService)).build();
    }

    @Test
    void acceptsAndReturnsNestedUserDataAsJson() throws Exception {
        when(userDataService.saveData(eq("traveler"), any(UserDataPatchDto.class)))
                .thenAnswer(invocation -> {
                    UserDataPatchDto patch = invocation.getArgument(1);
                    return Map.of(patch.key(), patch.value());
                });
        UsernamePasswordAuthenticationToken authentication =
                UsernamePasswordAuthenticationToken.authenticated("traveler", null, List.of());

        mockMvc.perform(put("/api/user/data")
                        .principal(authentication)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"key":"armtravel-trips","value":[{"id":"trip-1"}]}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.armtravel-trips[0].id").value("trip-1"));

        verify(userDataService).saveData(eq("traveler"), any(UserDataPatchDto.class));
    }
}
