package com.example.armeniatravel.userAndRegister.mapper;

import com.example.armeniatravel.userAndRegister.dto.RegisterRequestDto;
import com.example.armeniatravel.userAndRegister.dto.UserResponseDto;
import com.example.armeniatravel.userAndRegister.model.User;
import com.example.armeniatravel.userAndRegister.model.enums.Role;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class UserMapper {
    public User toEntity(RegisterRequestDto registerRequestDto) {
        User user = new User();
        user.setUsername(registerRequestDto.getUsername());
        user.setEmail(registerRequestDto.getEmail());
        user.setPassword(registerRequestDto.getPassword());
        user.setRole(Role.USER);
        user.setCreatedAt(LocalDateTime.now());
        return user;
    }

    public UserResponseDto toResponseDto(User user) {
        return new UserResponseDto(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt()
        );
    }
}
