package com.kunalumap.portfolio.dto.response;

import java.util.List;

/** Stable pagination shape (serialising Spring's Page directly is not a stable contract). */
public record AdminMessagePageResponse(
        List<AdminMessageResponse> items,
        int page,
        int size,
        long totalItems,
        int totalPages,
        long unread) {
}
