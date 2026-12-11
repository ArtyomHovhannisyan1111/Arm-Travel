package com.example.armeniatravel.userAndRegister.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UserDataPatchDto(
        @NotBlank String key,
        @NotNull Object value
) {
}
