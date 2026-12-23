package com.kunalumap.portfolio.repository;

import java.time.Instant;
import java.util.UUID;

import com.kunalumap.portfolio.entity.ContactMessage;
import com.kunalumap.portfolio.entity.MessageStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, UUID> {

    boolean existsByContentHashAndCreatedAtAfter(String contentHash, Instant since);

    long countByCreatedAtAfter(Instant since);

    long countByStatus(MessageStatus status);

    Page<ContactMessage> findByStatus(MessageStatus status, Pageable pageable);
}
