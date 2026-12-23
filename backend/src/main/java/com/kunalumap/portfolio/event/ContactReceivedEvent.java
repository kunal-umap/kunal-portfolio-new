package com.kunalumap.portfolio.event;

import java.util.UUID;

/** Published after a message is stored. Carries only the id; listeners load what they need. */
public record ContactReceivedEvent(UUID messageId) {
}
