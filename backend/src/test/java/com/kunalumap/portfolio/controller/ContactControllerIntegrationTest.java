package com.kunalumap.portfolio.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.aMapWithSize;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.concurrent.atomic.AtomicInteger;

import com.kunalumap.portfolio.entity.MessageStatus;
import com.kunalumap.portfolio.repository.ContactMessageRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ContactControllerIntegrationTest {

    /** Each test gets its own client IP so per-IP rate limits don't bleed between tests. */
    private static final AtomicInteger IP_SEQ = new AtomicInteger(1);

    @Autowired
    MockMvc mvc;

    @Autowired
    ContactMessageRepository repository;

    private String ip;

    @BeforeEach
    void setUp() {
        repository.deleteAll();
        ip = "10.0.%d.%d".formatted(IP_SEQ.get() / 250, IP_SEQ.getAndIncrement() % 250 + 1);
    }

    @Test
    void validMessageIsStoredAndNothingIsEchoedBack() throws Exception {
        mvc.perform(contact(validBody()))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$", aMapWithSize(1)))
                .andExpect(jsonPath("$.status").value("received"));

        assertThat(repository.findAll()).singleElement().satisfies(m -> {
            assertThat(m.getName()).isEqualTo("Priya Sharma");
            assertThat(m.getEmail()).isEqualTo("priya@acme-hiring.com");
            assertThat(m.getCompany()).isEqualTo("Acme Corp");
            assertThat(m.getMessage()).startsWith("Hi Kunal");
            assertThat(m.getStatus()).isEqualTo(MessageStatus.NEW);
            // Raw IP must never be persisted.
            assertThat(m.getIpHash()).hasSize(64).doesNotContain(ip);
        });
    }

    @Test
    void inputIsSanitisedBeforeStorage() throws Exception {
        String body = """
                {"name":"  Priya\\u202E  Sharma ","email":" priya@acme-hiring.com ",
                 "message":"Hi Kunal,\\r\\n\\r\\n\\r\\n\\r\\nwe have a backend role\\u0000 open for you.",
                 "elapsedMs":9000}""";

        mvc.perform(contact(body)).andExpect(status().isAccepted());

        var stored = repository.findAll().get(0);
        assertThat(stored.getName()).isEqualTo("Priya Sharma");
        assertThat(stored.getEmail()).isEqualTo("priya@acme-hiring.com");
        assertThat(stored.getMessage()).isEqualTo("Hi Kunal,\n\nwe have a backend role open for you.");
    }

    @Test
    void honeypotSubmissionIsSilentlyDropped() throws Exception {
        mvc.perform(contact(validBody().replace("\"elapsedMs\"", "\"website\":\"http://spam.example\",\"elapsedMs\"")))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.status").value("received"));

        assertThat(repository.count()).isZero();
    }

    @Test
    void instantSubmissionIsSilentlyDropped() throws Exception {
        mvc.perform(contact(validBody().replace("\"elapsedMs\":9000", "\"elapsedMs\":200")))
                .andExpect(status().isAccepted());
        mvc.perform(contact(validBody().replace("\"elapsedMs\":9000", "\"elapsedMs\":null")))
                .andExpect(status().isAccepted());

        assertThat(repository.count()).isZero();
    }

    @Test
    void linkStuffedMessageIsSilentlyDropped() throws Exception {
        String links = "Buy now https://a.example https://b.example www.c.example http://d.example";
        mvc.perform(contact(validBody().replace("Hi Kunal", links))).andExpect(status().isAccepted());

        assertThat(repository.count()).isZero();
    }

    @Test
    void duplicateMessageIsStoredOnce() throws Exception {
        mvc.perform(contact(validBody())).andExpect(status().isAccepted());
        mvc.perform(contact(validBody().replace("priya@acme-hiring.com", "PRIYA@acme-hiring.com")))
                .andExpect(status().isAccepted());

        assertThat(repository.count()).isEqualTo(1);
    }

    @Test
    void invalidFieldsReturnFieldErrorsWithoutEchoingInput() throws Exception {
        String body = """
                {"name":"P","email":"not-an-email<script>","message":"short","elapsedMs":9000}""";

        mvc.perform(contact(body))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.message").exists())
                .andExpect(content().string(not(containsString("<script>"))));

        assertThat(repository.count()).isZero();
    }

    @Test
    void invisibleOnlyMessageIsRejected() throws Exception {
        // 30 zero-width spaces: not blank to a naive check, empty after sanitising.
        String body = validBody().replaceFirst("\"message\":\"[^\"]*\"",
                "\"message\":\"" + "\\\\u200B".repeat(30) + "\"");

        mvc.perform(contact(body)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.message").exists());
    }

    @Test
    void unknownPropertiesAreRejected() throws Exception {
        mvc.perform(contact(validBody().replace("\"elapsedMs\"", "\"status\":\"READ\",\"elapsedMs\"")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Malformed request body."));
    }

    @Test
    void malformedJsonDoesNotLeakParserDetails() throws Exception {
        mvc.perform(contact("{\"name\": "))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(not(containsString("Jackson"))))
                .andExpect(content().string(not(containsString("Exception"))));
    }

    @Test
    void oversizedBodyIsRejected() throws Exception {
        String huge = validBody().replace("Hi Kunal", "x".repeat(20_000));
        mvc.perform(contact(huge)).andExpect(status().isPayloadTooLarge());
    }

    @Test
    void perIpRateLimitKicksInWithRetryAfter() throws Exception {
        for (int i = 0; i < 3; i++) {
            mvc.perform(contact(validBody().replace("Hi Kunal", "Hi Kunal " + i))).andExpect(status().isAccepted());
        }
        mvc.perform(contact(validBody().replace("Hi Kunal", "Hi Kunal again")))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"));

        assertThat(repository.count()).isEqualTo(3);
    }

    @Test
    void securityHeadersArePresent() throws Exception {
        mvc.perform(contact(validBody()))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("Content-Security-Policy", containsString("default-src 'none'")))
                .andExpect(header().string("Referrer-Policy", "no-referrer"));
    }

    @Test
    void corsAllowsOnlyConfiguredOrigin() throws Exception {
        mvc.perform(options("/api/v1/contact")
                        .header("Origin", "https://portfolio.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://portfolio.example"));

        mvc.perform(options("/api/v1/contact")
                        .header("Origin", "https://evil.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void contactEndpointIsWriteOnly() throws Exception {
        mvc.perform(get("/api/v1/contact")).andExpect(status().isUnauthorized());
    }

    @Test
    void healthIsPublicButOpaque() throws Exception {
        mvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.components").doesNotExist());
        mvc.perform(get("/actuator/env")).andExpect(status().isUnauthorized());
    }

    private MockHttpServletRequestBuilder contact(String json) {
        return post("/api/v1/contact")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json)
                .with(r -> {
                    r.setRemoteAddr(ip);
                    return r;
                });
    }

    static String validBody() {
        return """
                {"name":"Priya Sharma","email":"priya@acme-hiring.com","company":"Acme Corp",
                 "message":"Hi Kunal, I came across your portfolio and would like to talk about a backend role.",
                 "elapsedMs":9000}""";
    }
}
