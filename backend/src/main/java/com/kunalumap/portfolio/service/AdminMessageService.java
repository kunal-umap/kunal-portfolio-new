package com.kunalumap.portfolio.service;

import java.time.Clock;
import java.util.UUID;

import com.kunalumap.portfolio.dto.response.AdminMessagePageResponse;
import com.kunalumap.portfolio.dto.response.AdminMessageResponse;
import com.kunalumap.portfolio.entity.ContactMessage;
import com.kunalumap.portfolio.entity.MessageStatus;
import com.kunalumap.portfolio.exception.NotFoundException;
import com.kunalumap.portfolio.repository.ContactMessageRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminMessageService {

    private final ContactMessageRepository repository;
    private final Clock clock;

    public AdminMessageService(ContactMessageRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public AdminMessagePageResponse list(MessageStatus status, int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<ContactMessage> result = status == null
                ? repository.findAll(pageable)
                : repository.findByStatus(status, pageable);
        return new AdminMessagePageResponse(
                result.getContent().stream().map(AdminMessageResponse::from).toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                repository.countByStatus(MessageStatus.NEW));
    }

    @Transactional(readOnly = true)
    public AdminMessageResponse get(UUID id) {
        return AdminMessageResponse.from(find(id));
    }

    @Transactional
    public AdminMessageResponse updateStatus(UUID id, MessageStatus status) {
        var message = find(id);
        message.changeStatus(status, clock.instant());
        return AdminMessageResponse.from(message);
    }

    @Transactional
    public void delete(UUID id) {
        repository.delete(find(id));
    }

    private ContactMessage find(UUID id) {
        return repository.findById(id).orElseThrow(NotFoundException::new);
    }
}
