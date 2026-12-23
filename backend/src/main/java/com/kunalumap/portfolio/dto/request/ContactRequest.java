package com.kunalumap.portfolio.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import com.kunalumap.portfolio.util.InputSanitizer;

/**
 * Public contact form payload. Unknown JSON properties are rejected globally
 * (spring.jackson.deserialization.fail-on-unknown-properties), so clients can't
 * smuggle fields like "status" or "id" in.
 *
 * @param website   honeypot: hidden from humans, bots tend to fill it in
 * @param elapsedMs how long the form was open before submit, measured client-side (time trap)
 */
public record ContactRequest(
        @NotBlank(message = "Please tell me your name.")
        @Size(min = 2, max = 100, message = "Name should be 2-100 characters.")
        String name,

        @NotBlank(message = "An email is needed so I can reply.")
        @Size(max = 254, message = "That email is too long.")
        @Email(regexp = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}$", message = "That doesn't look like a valid email.")
        String email,

        @Size(max = 120, message = "Company should be at most 120 characters.")
        String company,

        @NotBlank(message = "Message can't be empty.")
        @Size(min = 20, max = 5000, message = "Message should be 20-5000 characters.")
        String message,

        @Size(max = 200)
        String website,

        Long elapsedMs) {

    /** Sanitise on construction so bean validation runs against the cleaned values. */
    public ContactRequest {
        name = InputSanitizer.line(name);
        email = InputSanitizer.line(email);
        company = InputSanitizer.line(company);
        message = InputSanitizer.multiline(message);
        website = InputSanitizer.line(website);
    }
}
