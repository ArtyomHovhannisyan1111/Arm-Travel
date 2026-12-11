package com.example.armeniatravel.userAndRegister.controller;

import com.example.armeniatravel.userAndRegister.dto.UserResponseDto;
import com.example.armeniatravel.userAndRegister.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<UserResponseDto> getCurrentUser(Authentication authentication) {
        Optional<UserResponseDto> user = authService.getCurrentUser(authentication.getName());
        return user.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
