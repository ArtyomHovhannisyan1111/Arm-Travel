package com.example.armeniatravel.userAndRegister.util;

import com.example.armeniatravel.userAndRegister.repository.UserRepository;
import lombok.experimental.UtilityClass;

@UtilityClass
public class ValidationUtil {
    public void validateEmailNotTaken(UserRepository userRepository, String email) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already taken!");
        }
    }

    public void validateUsernameNotTaken(UserRepository userRepository, String username) {
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username is already taken!");
        }
    }
}
