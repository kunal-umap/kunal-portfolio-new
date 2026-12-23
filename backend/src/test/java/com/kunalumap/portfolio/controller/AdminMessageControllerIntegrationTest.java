package com.kunalumap.portfolio.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.UUID;

import com.kunalumap.portfolio.entity.ContactMessage;
import com.kunalumap.portfolio.repository.ContactMessageRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminMessageControllerIntegrationTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ContactMessageRepository repository;

    private ContactMessage stored;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
        stored = repository.save(new ContactMessage("Priya Sharma", "priya@acme-hiring.com", "Acme", "Hello there, let's talk.",
                "a".repeat(64), "b".repeat(64), "JUnit", Instant.parse("2026-12-01T10:00:00Z")));
    }

    @Test
    void inboxRequiresAuthAndNeverTriggersBrowserLoginDialog() throws Exception {
        mvc.perform(get("/api/v1/admin/messages"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().doesNotExist("WWW-Authenticate"));

        mvc.perform(get("/api/v1/admin/messages").with(httpBasic("admin", "wrong-password-123")))
                .andExpect(status().isUnauthorized())
                .andExpect(header().doesNotExist("WWW-Authenticate"));
    }

    @Test
    void listsMessagesWithoutInternalFields() throws Exception {
        mvc.perform(get("/api/v1/admin/messages").with(admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.unread").value(1))
                .andExpect(jsonPath("$.items[0].email").value("priya@acme-hiring.com"))
                .andExpect(jsonPath("$.items[0].ipHash").doesNotExist())
                .andExpect(jsonPath("$.items[0].contentHash").doesNotExist())
                .andExpect(jsonPath("$.items[0].userAgent").doesNotExist());
    }

    @Test
    void filtersByStatus() throws Exception {
        mvc.perform(get("/api/v1/admin/messages?status=ARCHIVED").with(admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(0));
        mvc.perform(get("/api/v1/admin/messages?status=BOGUS").with(admin()))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/admin/messages?size=1000").with(admin()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void marksAsReadAndDeletes() throws Exception {
        mvc.perform(patch("/api/v1/admin/messages/{id}", stored.getId()).with(admin())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"READ\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("READ"))
                .andExpect(jsonPath("$.readAt").exists());

        mvc.perform(delete("/api/v1/admin/messages/{id}", stored.getId()).with(admin()))
                .andExpect(status().isNoContent());
        assertThat(repository.count()).isZero();
    }

    @Test
    void unknownIdIs404() throws Exception {
        mvc.perform(get("/api/v1/admin/messages/{id}", UUID.randomUUID()).with(admin()))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/admin/messages/not-a-uuid").with(admin()))
                .andExpect(status().isBadRequest());
    }

    private static RequestPostProcessor admin() {
        return httpBasic("admin", "test-admin-password");
    }
}
