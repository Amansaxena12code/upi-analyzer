package com.upianalyzer.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
@Slf4j
public class TransactionWebSocketHandler extends TextWebSocketHandler {

    private final List<WebSocketSession> sessions = new CopyOnWriteArrayList<>();
    private final Map<String, String> userSessions = new HashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.add(session);
        log.info("WebSocket connection established: {}", session.getId());
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        try {
            String payload = message.getPayload();
            WebSocketMessage wsMessage = objectMapper.readValue(payload, WebSocketMessage.class);

            if ("REGISTER".equals(wsMessage.getType())) {
                userSessions.put(wsMessage.getUsername(), session.getId());
                log.info("User registered for WebSocket: {}", wsMessage.getUsername());
            } else if ("BROADCAST".equals(wsMessage.getType())) {
                broadcastMessage(wsMessage);
            }
        } catch (Exception e) {
            log.error("Error handling WebSocket message", e);
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        sessions.remove(session);
        userSessions.values().removeIf(sessionId -> sessionId.equals(session.getId()));
        log.info("WebSocket connection closed: {}", session.getId());
    }

    public void sendToUser(String username, Object data) {
        String sessionId = userSessions.get(username);
        if (sessionId != null) {
            sessions.stream()
                    .filter(s -> s.getId().equals(sessionId) && s.isOpen())
                    .forEach(s -> {
                        try {
                            String message = objectMapper.writeValueAsString(data);
                            s.sendMessage(new TextMessage(message));
                        } catch (IOException e) {
                            log.error("Error sending WebSocket message to user: {}", username, e);
                        }
                    });
        }
    }

    private void broadcastMessage(WebSocketMessage message) {
        sessions.stream()
                .filter(WebSocketSession::isOpen)
                .forEach(session -> {
                    try {
                        String payload = objectMapper.writeValueAsString(message);
                        session.sendMessage(new TextMessage(payload));
                    } catch (IOException e) {
                        log.error("Error broadcasting WebSocket message", e);
                    }
                });
    }
}
