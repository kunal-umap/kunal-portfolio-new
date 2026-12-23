package com.kunalumap.portfolio.security;

import java.io.IOException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import com.kunalumap.portfolio.util.ProblemResponses;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

/**
 * Returns a plain problem+json 401. Deliberately does NOT send a {@code WWW-Authenticate}
 * header: that would make browsers show a native login dialog and cache the credentials,
 * which re-opens the door to CSRF on the admin endpoints.
 */
@Component
public class JsonAuthEntryPoint implements AuthenticationEntryPoint {

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException ex)
            throws IOException {
        ProblemResponses.write(response, HttpStatus.UNAUTHORIZED, "Authentication required.");
    }
}
