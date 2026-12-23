package com.kunalumap.portfolio.service;

import java.util.Optional;
import java.util.regex.Pattern;

import com.kunalumap.portfolio.config.AppProperties;
import com.kunalumap.portfolio.dto.request.ContactRequest;

import org.springframework.stereotype.Component;

/**
 * Cheap, stateless heuristics that catch the bulk of automated form spam without
 * bothering real visitors with a CAPTCHA. Stateful checks (duplicates, global volume)
 * live in {@link ContactService} because they need the database.
 */
@Component
class SpamGuard {

    private static final Pattern LINK = Pattern.compile("(?i)\\b(?:https?://|www\\.)");

    private final AppProperties.Spam config;

    SpamGuard(AppProperties props) {
        this.config = props.spam();
    }

    /** @return the reason the request looks automated, or empty if it looks human. */
    Optional<String> check(ContactRequest request) {
        if (request.website() != null) {
            return Optional.of("honeypot");
        }
        if (request.elapsedMs() == null || request.elapsedMs() < 0) {
            return Optional.of("missing-timer");
        }
        if (request.elapsedMs() < config.minFillTime().toMillis()) {
            return Optional.of("too-fast");
        }
        if (countLinks(request.message()) > config.maxLinks()) {
            return Optional.of("too-many-links");
        }
        return Optional.empty();
    }

    private static int countLinks(String text) {
        var matcher = LINK.matcher(text);
        int count = 0;
        while (matcher.find()) {
            count++;
        }
        return count;
    }
}
