package com.aiarena.service;

import com.aiarena.dto.BattleEventDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Send a battle event to all subscribers of a specific battle.
     */
    public void sendBattleEvent(String battleId, BattleEventDto event) {
        String destination = "/topic/battle/" + battleId;
        messagingTemplate.convertAndSend(destination, event);
        log.debug("Sent {} event to {}", event.getType(), destination);
    }

    /**
     * Broadcast a global event (e.g., new battle started, tournament update).
     */
    public void broadcastEvent(String topic, Object payload) {
        messagingTemplate.convertAndSend("/topic/" + topic, payload);
    }
}
