package com.example.armeniatravel.userAndRegister.config;

import org.junit.jupiter.api.Test;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Properties;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class LocalizedMessagesTest {
    @Test
    void everyMessageHasEnglishAndRussianTranslations() throws Exception {
        Properties armenian = load("messages.properties");
        Properties english = load("messages_en.properties");
        Properties russian = load("messages_ru.properties");

        assertEquals(armenian.stringPropertyNames(), english.stringPropertyNames());
        assertEquals(armenian.stringPropertyNames(), russian.stringPropertyNames());

        for (String key : english.stringPropertyNames()) {
            assertFalse(containsArmenian(english.getProperty(key)), "English message contains Armenian: " + key);
            assertFalse(containsArmenian(russian.getProperty(key)), "Russian message contains Armenian: " + key);
        }
    }

    private Properties load(String resource) throws Exception {
        try (InputStream stream = getClass().getClassLoader().getResourceAsStream(resource)) {
            if (stream == null) {
                throw new IllegalStateException("Missing localization resource: " + resource);
            }
            Properties properties = new Properties();
            properties.load(new InputStreamReader(stream, StandardCharsets.UTF_8));
            return properties;
        }
    }

    private boolean containsArmenian(String value) {
        return value.codePoints().anyMatch(codePoint ->
                Character.UnicodeBlock.of(codePoint) == Character.UnicodeBlock.ARMENIAN);
    }
}
