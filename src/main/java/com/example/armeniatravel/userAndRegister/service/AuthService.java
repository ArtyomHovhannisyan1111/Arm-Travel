package com.example.armeniatravel.userAndRegister.service;

import com.example.armeniatravel.userAndRegister.dto.AuthResponseDto;
import com.example.armeniatravel.userAndRegister.dto.LoginRequestDto;
import com.example.armeniatravel.userAndRegister.dto.RegisterRequestDto;
import com.example.armeniatravel.userAndRegister.dto.UserResponseDto;
import com.example.armeniatravel.userAndRegister.mapper.UserMapper;
import com.example.armeniatravel.userAndRegister.model.User;
import com.example.armeniatravel.userAndRegister.model.enums.Role;
import com.example.armeniatravel.userAndRegister.repository.UserRepository;
import com.example.armeniatravel.userAndRegister.util.JwtUtil;
import com.example.armeniatravel.userAndRegister.util.PasswordUtil;
import com.example.armeniatravel.userAndRegister.util.ValidationUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final JwtUtil jwtUtil;

    public AuthResponseDto register(RegisterRequestDto requestDto) {
        ValidationUtil.validateEmailNotTaken(userRepository, requestDto.getEmail());
        ValidationUtil.validateUsernameNotTaken(userRepository, requestDto.getUsername());

        String hashedPassword = PasswordUtil.hashPassword(requestDto.getPassword());

        User user = userMapper.toEntity(requestDto);
        user.setPassword(hashedPassword);
        user.setRole(Role.USER);

        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getUsername());
        return new AuthResponseDto(token, user.getUsername());
    }

    public AuthResponseDto login(LoginRequestDto requestDto) {
        User user = userRepository.findByEmail(requestDto.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found!"));

        boolean isPasswordValid = PasswordUtil.verifyPassword(requestDto.getPassword(), user.getPassword());

        if (!isPasswordValid) {
            throw new RuntimeException("Invalid password!");
        }

        String token = jwtUtil.generateToken(user.getUsername());
        return new AuthResponseDto(token, user.getUsername());
    }

    public Optional<UserResponseDto> getCurrentUser(String username) {
        return userRepository.findByUsername(username).map(userMapper::toResponseDto);
    }
}
