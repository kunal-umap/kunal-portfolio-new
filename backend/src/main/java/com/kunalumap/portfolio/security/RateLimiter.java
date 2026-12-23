package com.kunalumap.portfolio.security;

import java.time.Duration;
import java.util.function.Supplier;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;

import com.kunalumap.portfolio.config.AppProperties;

import org.springframework.stereotype.Component;

/**
 * In-memory token buckets per client IP. Entries expire after a day of inactivity and
 * the map is size-bounded, so a flood of spoofed addresses cannot exhaust memory.
 *
 * <p>This is per-instance. If the backend is ever scaled horizontally, swap the Caffeine
 * map for a bucket4j Redis/JDBC proxy manager.
 */
@Component
public class RateLimiter {

    public enum Scope { CONTACT, ADMIN }

    private final Cache<String, Bucket> buckets;
    private final AppProperties.RateLimit limits;

    public RateLimiter(AppProperties props) {
        this.limits = props.rateLimit();
        this.buckets = Caffeine.newBuilder()
                .maximumSize(limits.maxTrackedClients())
                .expireAfterAccess(Duration.ofDays(1))
                .build();
    }

    /** @return 0 when the request is allowed, otherwise seconds until the next token. */
    public long tryConsume(Scope scope, String clientKey) {
        Bucket bucket = buckets.get(scope + ":" + clientKey, k -> newBucket(scope).get());
        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);
        if (probe.isConsumed()) {
            return 0;
        }
        return Math.max(1, Duration.ofNanos(probe.getNanosToWaitForRefill()).toSeconds());
    }

    private Supplier<Bucket> newBucket(Scope scope) {
        return switch (scope) {
            case CONTACT -> () -> Bucket.builder()
                    .addLimit(Bandwidth.builder().capacity(limits.contactPerHour())
                            .refillGreedy(limits.contactPerHour(), Duration.ofHours(1)).build())
                    .addLimit(Bandwidth.builder().capacity(limits.contactPerDay())
                            .refillGreedy(limits.contactPerDay(), Duration.ofDays(1)).build())
                    .build();
            case ADMIN -> () -> Bucket.builder()
                    .addLimit(Bandwidth.builder().capacity(limits.adminPerMinute())
                            .refillGreedy(limits.adminPerMinute(), Duration.ofMinutes(1)).build())
                    .build();
        };
    }
}
