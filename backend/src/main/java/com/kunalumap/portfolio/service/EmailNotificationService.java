package com.kunalumap.portfolio.service;

import com.kunalumap.portfolio.config.AppProperties;
import com.kunalumap.portfolio.event.ContactReceivedEvent;
import com.kunalumap.portfolio.repository.ContactMessageRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Optional: emails the site owner when a new message lands, with Reply-To set to the
 * sender so answering is one click. Enabled with NOTIFY_ENABLED=true plus SMTP settings.
 * Runs after commit and off the request thread, so a slow or failing SMTP server never
 * affects the visitor.
 */
@Component
@ConditionalOnProperty(prefix = "app.notification", name = "enabled", havingValue = "true")
class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;
    private final ContactMessageRepository repository;
    private final AppProperties.Notification config;

    EmailNotificationService(JavaMailSender mailSender, ContactMessageRepository repository, AppProperties props) {
        this.mailSender = mailSender;
        this.repository = repository;
        this.config = props.notification();
    }

    @Async
    @TransactionalEventListener
    void onContactReceived(ContactReceivedEvent event) {
        repository.findById(event.messageId()).ifPresent(m -> {
            var mail = new SimpleMailMessage();
            mail.setTo(config.to());
            mail.setFrom(config.from());
            mail.setReplyTo(m.getEmail());
            mail.setSubject("Portfolio: new message from " + m.getName());
            mail.setText("""
                    From:    %s <%s>
                    Company: %s

                    %s
                    """.formatted(m.getName(), m.getEmail(), m.getCompany() == null ? "-" : m.getCompany(),
                    m.getMessage()));
            try {
                mailSender.send(mail);
            } catch (MailException e) {
                // Message is already safely stored; just record that the ping failed.
                log.warn("Could not send notification for message id={}: {}", m.getId(), e.getClass().getSimpleName());
            }
        });
    }
}
