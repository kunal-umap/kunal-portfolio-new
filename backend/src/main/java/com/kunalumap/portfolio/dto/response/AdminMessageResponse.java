package com.kunalumap.portfolio.dto.response;

import java.time.Instant;
import java.util.UUID;
import com.kunalumap.portfolio.entity.ContactMessage;
import com.kunalumap.portfolio.entity.MessageStatus;

/** What the inbox UI sees. Internal fields (IP hash, content hash, user agent) stay server-side. */
public record AdminMessageResponse(
        UUID id,
        String name,
        String email,
        String company,
        String message,
        MessageStatus status,
        Instant createdAt,
        Instant readAt) {

    public static AdminMessageResponse from(ContactMessage m) {
        return new AdminMessageResponse(m.getId(), m.getName(), m.getEmail(), m.getCompany(), m.getMessage(),
                m.getStatus(), m.getCreatedAt(), m.getReadAt());
    }
}
