package com.kunalumap.portfolio.exception;

public class InboxFullException extends RuntimeException {

    public InboxFullException() {
        super("Daily message limit reached");
    }
}
