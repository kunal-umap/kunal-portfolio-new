package com.kunalumap.portfolio.config;

import java.time.Clock;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ClockConfig {

    /** Injected instead of calling Instant.now() directly, so time-based rules are testable. */
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
