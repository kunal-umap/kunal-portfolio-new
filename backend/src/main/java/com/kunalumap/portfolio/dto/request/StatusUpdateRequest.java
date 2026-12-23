package com.kunalumap.portfolio.dto.request;

import jakarta.validation.constraints.NotNull;

import com.kunalumap.portfolio.entity.MessageStatus;

/** Body of {@code PATCH /api/v1/admin/messages/{id}}. */
public record StatusUpdateRequest(@NotNull MessageStatus status) {
}
