package com.kunalumap.portfolio.security;

import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import com.kunalumap.portfolio.util.ProblemResponses;

import org.springframework.http.HttpStatus;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * A contact message is a few KB at most. Reject anything bigger before Jackson reads it,
 * and refuse chunked bodies with no declared length.
 */
public class RequestSizeFilter extends OncePerRequestFilter {

    static final long MAX_BODY_BYTES = 16 * 1024;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        boolean hasBody = "POST".equals(request.getMethod()) || "PATCH".equals(request.getMethod());
        if (hasBody) {
            long length = request.getContentLengthLong();
            if (length < 0) {
                ProblemResponses.write(response, HttpStatus.LENGTH_REQUIRED, "Content-Length is required.");
                return;
            }
            if (length > MAX_BODY_BYTES) {
                ProblemResponses.write(response, HttpStatus.PAYLOAD_TOO_LARGE, "Request body is too large.");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
