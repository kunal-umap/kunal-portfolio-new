CREATE TABLE contact_message (
    id           UUID                     PRIMARY KEY,
    name         VARCHAR(100)             NOT NULL,
    email        VARCHAR(254)             NOT NULL,
    company      VARCHAR(120),
    message      VARCHAR(5000)            NOT NULL,
    status       VARCHAR(16)              NOT NULL DEFAULT 'NEW',
    content_hash VARCHAR(64)              NOT NULL,
    ip_hash      VARCHAR(64)              NOT NULL,
    user_agent   VARCHAR(255),
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL,
    read_at      TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_contact_message_created_at ON contact_message (created_at DESC);
CREATE INDEX idx_contact_message_status ON contact_message (status);
CREATE INDEX idx_contact_message_content_hash ON contact_message (content_hash);
