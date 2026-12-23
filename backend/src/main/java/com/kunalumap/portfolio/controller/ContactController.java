package com.kunalumap.portfolio.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import com.kunalumap.portfolio.dto.request.ContactRequest;
import com.kunalumap.portfolio.dto.response.ContactSubmissionResponse;
import com.kunalumap.portfolio.service.ContactService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Public contact form endpoint. Write-only: nothing stored is ever read back through here. */
@RestController
@RequestMapping("/api/v1/contact")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ContactSubmissionResponse submit(@Valid @RequestBody ContactRequest request, HttpServletRequest http) {
        contactService.submit(request, http.getRemoteAddr(), http.getHeader(HttpHeaders.USER_AGENT));
        return ContactSubmissionResponse.RECEIVED;
    }
}
