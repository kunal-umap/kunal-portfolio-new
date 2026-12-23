package com.kunalumap.portfolio.security;

import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import com.kunalumap.portfolio.util.ProblemResponses;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Registered inside the security chain right after CORS (so 429s still carry CORS headers
 * the browser can read) and before authentication (so admin password guessing is throttled).
 *
 * <p>Client IP comes from {@link HttpServletRequest#getRemoteAddr()}. When deployed behind
 * a reverse proxy, {@code server.forward-headers-strategy=native} makes Tomcat resolve it
 * from X-Forwarded-For, trusting only private-network proxies by default.
 */
public class RateLimitFilter extends OncePerRequestFilter {

    private final RateLimiter limiter;

    public RateLimitFilter(RateLimiter limiter) {
        this.limiter = limiter;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        RateLimiter.Scope scope = scopeFor(request);
        if (scope != null) {
            long retryAfter = limiter.tryConsume(scope, request.getRemoteAddr());
            if (retryAfter > 0) {
                response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(retryAfter));
                ProblemResponses.write(response, HttpStatus.TOO_MANY_REQUESTS,
                        "Too many requests. Please try again later.");
                return;
            }
        }
        chain.doFilter(request, response);
    }

    private static RateLimiter.Scope scopeFor(HttpServletRequest request) {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        if (HttpMethod.OPTIONS.matches(request.getMethod())) {
            return null;
        }
        if (HttpMethod.POST.matches(request.getMethod()) && path.equals("/api/v1/contact")) {
            return RateLimiter.Scope.CONTACT;
        }
        if (path.startsWith("/api/v1/admin")) {
            return RateLimiter.Scope.ADMIN;
        }
        return null;
    }
}
