package com.example.armeniatravel.userAndRegister.controller;

import com.example.armeniatravel.userAndRegister.dto.UserDataPatchDto;
import com.example.armeniatravel.userAndRegister.service.UserDataService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/user/data")
@RequiredArgsConstructor
public class UserDataController {
    private final UserDataService userDataService;

    @GetMapping
    public Map<String, Object> getCurrentUserData(Authentication authentication) {
        return userDataService.getData(authentication.getName());
    }

    @PutMapping
    public Map<String, Object> saveCurrentUserData(
            Authentication authentication,
            @Valid @RequestBody UserDataPatchDto patch
    ) {
        return userDataService.saveData(authentication.getName(), patch);
    }
}
