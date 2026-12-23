package com.kunalumap.portfolio.service;

import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Optional;

import com.kunalumap.portfolio.config.AppProperties;
import com.kunalumap.portfolio.dto.request.ContactRequest;
import com.kunalumap.portfolio.entity.ContactMessage;
import com.kunalumap.portfolio.event.ContactReceivedEvent;
import com.kunalumap.portfolio.exception.InboxFullException;
import com.kunalumap.portfolio.repository.ContactMessageRepository;
import com.kunalumap.portfolio.util.Hashing;
import com.kunalumap.portfolio.util.InputSanitizer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);

    private final ContactMessageRepository repository;
    private final SpamGuard spamGuard;
    private final ApplicationEventPublisher events;
    private final AppProperties props;
    private final Clock clock;

    public ContactService(ContactMessageRepository repository, SpamGuard spamGuard, ApplicationEventPublisher events,
                   AppProperties props, Clock clock) {
        this.repository = repository;
        this.spamGuard = spamGuard;
        this.events = events;
        this.props = props;
        this.clock = clock;
    }

    /**
     * Stores a message if it passes the spam checks.
     *
     * <p>Spam and duplicates are dropped <em>silently</em> — the caller gets the same
     * response either way, so bots learn nothing about which rule they tripped.
     * Logs carry the reason but never the sender's name, email or message.
     */
    @Transactional
    public void submit(ContactRequest request, String clientIp, String userAgent) {
        Instant now = clock.instant();

        Optional<String> spamReason = spamGuard.check(request);
        if (spamReason.isPresent()) {
            log.info("Dropped contact submission: reason={}", spamReason.get());
            return;
        }

        String contentHash = Hashing.sha256Hex(request.email().toLowerCase(Locale.ROOT) + "\n" + request.message());
        if (repository.existsByContentHashAndCreatedAtAfter(contentHash, now.minus(props.spam().duplicateWindow()))) {
            log.info("Dropped contact submission: reason=duplicate");
            return;
        }

        if (repository.countByCreatedAtAfter(now.minus(1, ChronoUnit.DAYS)) >= props.spam().dailyGlobalLimit()) {
            log.warn("Daily global contact limit reached; rejecting submission");
            throw new InboxFullException();
        }

        var saved = repository.save(new ContactMessage(
                request.name(),
                request.email(),
                request.company(),
                request.message(),
                contentHash,
                Hashing.hmacSha256Hex(props.privacy().ipHashSecret(), clientIp),
                InputSanitizer.truncate(InputSanitizer.line(userAgent), 255),
                now));

        log.info("Stored contact message id={}", saved.getId());
        events.publishEvent(new ContactReceivedEvent(saved.getId()));
    }
}
