package com.kunalumap.portfolio.config;

import java.time.Duration;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Everything tunable lives here and is bound from {@code app.*} in application.yml,
 * which in turn reads environment variables. Startup fails fast if a required
 * secret is missing or too weak.
 */
@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        @Valid @NotNull Cors cors,
        @Valid @NotNull Admin admin,
        @Valid @NotNull RateLimit rateLimit,
        @Valid @NotNull Spam spam,
        @Valid @NotNull Privacy privacy,
        @Valid @NotNull Notification notification) {

    public record Cors(@NotEmpty List<String> allowedOrigins) {
    }

    public record Admin(
            @NotBlank String username,
            @NotBlank @Size(min = 12, message = "ADMIN_PASSWORD must be at least 12 characters") String password) {
    }

    /** Token-bucket limits, keyed by client IP. */
    public record RateLimit(
            @Min(1) int contactPerHour,
            @Min(1) int contactPerDay,
            @Min(1) int adminPerMinute,
            @Min(1) long maxTrackedClients) {
    }

    public record Spam(
            /** Submissions faster than this after the form was opened are treated as bots. */
            @NotNull Duration minFillTime,
            @Min(0) int maxLinks,
            /** Hard ceiling on stored messages per day, across all senders. */
            @Min(1) int dailyGlobalLimit,
            @NotNull Duration duplicateWindow) {
    }

    public record Privacy(
            /** Secret used to HMAC client IPs before storage, so raw IPs never hit the DB. */
            @NotBlank @Size(min = 16, message = "IP_HASH_SECRET must be at least 16 characters") String ipHashSecret) {
    }

    public record Notification(boolean enabled, String to, String from) {
    }
}
