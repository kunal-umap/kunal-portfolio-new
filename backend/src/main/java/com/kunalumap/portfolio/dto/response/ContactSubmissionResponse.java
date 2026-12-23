package com.kunalumap.portfolio.dto.response;

/**
 * Deliberately identical for every accepted submission — stored, dropped as spam, or
 * ignored as a duplicate — so callers learn nothing about what happened to it.
 */
public record ContactSubmissionResponse(String status) {

    public static final ContactSubmissionResponse RECEIVED = new ContactSubmissionResponse("received");
}
