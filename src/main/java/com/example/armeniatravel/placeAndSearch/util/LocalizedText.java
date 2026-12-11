package com.example.armeniatravel.placeAndSearch.util;

import org.springframework.context.i18n.LocaleContextHolder;

import java.util.Locale;

public final class LocalizedText {
    private LocalizedText() {
    }

    public static String resolve(String armenian, String english, String russian) {
        Locale locale = LocaleContextHolder.getLocale();
        String language = locale.getLanguage();

        return switch (language) {
            case "en" -> firstNonBlank(english, russian, armenian);
            case "ru" -> firstNonBlank(russian, english, armenian);
            default -> firstNonBlank(armenian, english, russian);
        };
    }

    private static String firstNonBlank(String preferred, String fallback, String lastResort) {
        if (preferred != null && !preferred.isBlank()) {
            return preferred;
        }
        if (fallback != null && !fallback.isBlank()) {
            return fallback;
        }
        return lastResort;
    }
}
