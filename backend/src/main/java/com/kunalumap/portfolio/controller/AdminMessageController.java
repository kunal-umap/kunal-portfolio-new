package com.kunalumap.portfolio.controller;

import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import com.kunalumap.portfolio.dto.request.StatusUpdateRequest;
import com.kunalumap.portfolio.dto.response.AdminMessagePageResponse;
import com.kunalumap.portfolio.dto.response.AdminMessageResponse;
import com.kunalumap.portfolio.entity.MessageStatus;
import com.kunalumap.portfolio.service.AdminMessageService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Private inbox. Every route requires ROLE_ADMIN (configured in config/SecurityConfig). */
@RestController
@RequestMapping("/api/v1/admin/messages")
public class AdminMessageController {

    private final AdminMessageService service;

    public AdminMessageController(AdminMessageService service) {
        this.service = service;
    }

    @GetMapping
    public AdminMessagePageResponse list(@RequestParam(required = false) MessageStatus status,
                                         @RequestParam(defaultValue = "0") @Min(0) int page,
                                         @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return service.list(status, page, size);
    }

    @GetMapping("/{id}")
    public AdminMessageResponse get(@PathVariable UUID id) {
        return service.get(id);
    }

    @PatchMapping("/{id}")
    public AdminMessageResponse updateStatus(@PathVariable UUID id, @Valid @RequestBody StatusUpdateRequest body) {
        return service.updateStatus(id, body.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        service.delete(id);
    }
}
