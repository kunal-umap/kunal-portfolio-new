package com.kunalumap.portfolio.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "contact_message")
public class ContactMessage {

    /** Random, so message ids can't be enumerated even by an authenticated client. */
    @Id
    private UUID id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(length = 120)
    private String company;

    @Column(nullable = false, length = 5000)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private MessageStatus status;

    @Column(name = "content_hash", nullable = false, length = 64)
    private String contentHash;

    @Column(name = "ip_hash", nullable = false, length = 64)
    private String ipHash;

    @Column(name = "user_agent", length = 255)
    private String userAgent;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "read_at")
    private Instant readAt;

    protected ContactMessage() {
        // for JPA
    }

    public ContactMessage(String name, String email, String company, String message,
                          String contentHash, String ipHash, String userAgent, Instant createdAt) {
        this.id = UUID.randomUUID();
        this.name = name;
        this.email = email;
        this.company = company;
        this.message = message;
        this.contentHash = contentHash;
        this.ipHash = ipHash;
        this.userAgent = userAgent;
        this.createdAt = createdAt;
        this.status = MessageStatus.NEW;
    }

    public void changeStatus(MessageStatus newStatus, Instant now) {
        if (newStatus != MessageStatus.NEW && readAt == null) {
            readAt = now;
        }
        if (newStatus == MessageStatus.NEW) {
            readAt = null;
        }
        this.status = newStatus;
    }

    public UUID getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getCompany() { return company; }
    public String getMessage() { return message; }
    public MessageStatus getStatus() { return status; }
    public String getContentHash() { return contentHash; }
    public String getIpHash() { return ipHash; }
    public String getUserAgent() { return userAgent; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getReadAt() { return readAt; }
}
