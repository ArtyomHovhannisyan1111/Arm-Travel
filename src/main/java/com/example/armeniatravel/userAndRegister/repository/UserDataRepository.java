package com.example.armeniatravel.userAndRegister.repository;

import com.example.armeniatravel.userAndRegister.model.UserData;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserDataRepository extends JpaRepository<UserData, Long> {
    Optional<UserData> findByUserUsername(String username);
}
