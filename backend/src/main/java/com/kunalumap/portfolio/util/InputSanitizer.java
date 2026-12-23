package com.kunalumap.portfolio.util;

import java.text.Normalizer;
import java.util.regex.Pattern;

/**
 * Normalises free text before it is stored. This is not HTML escaping — output encoding
 * is the renderer's job (React escapes by default). The goal here is to store clean,
 * canonical text: no control characters, no bidi overrides, no zero-width tricks.
 */
public final class InputSanitizer {

    // C0/C1 controls except tab and newline, plus zero-width and bidi override characters.
    private static final Pattern UNSAFE_CHARS =
            Pattern.compile("[\\p{Cc}&&[^\\n\\t]]|[\\u200B-\\u200F\\u202A-\\u202E\\u2066-\\u2069\\uFEFF]");
    private static final Pattern EXCESS_BLANK_LINES = Pattern.compile("\\n{3,}");
    private static final Pattern WHITESPACE_RUNS = Pattern.compile("\\s+");

    private InputSanitizer() {
    }

    /** Single-line fields: names, companies, emails. */
    public static String line(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = UNSAFE_CHARS.matcher(nfc(value)).replaceAll("");
        cleaned = WHITESPACE_RUNS.matcher(cleaned).replaceAll(" ").trim();
        return cleaned.isEmpty() ? null : cleaned;
    }

    /** Multi-line body text: keeps paragraphs, collapses runs of blank lines. */
    public static String multiline(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = nfc(value).replace("\r\n", "\n").replace('\r', '\n');
        cleaned = UNSAFE_CHARS.matcher(cleaned).replaceAll("");
        cleaned = EXCESS_BLANK_LINES.matcher(cleaned).replaceAll("\n\n").strip();
        return cleaned.isEmpty() ? null : cleaned;
    }

    public static String truncate(String value, int max) {
        if (value == null || value.length() <= max) {
            return value;
        }
        return value.substring(0, max);
    }

    private static String nfc(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFC);
    }
}
