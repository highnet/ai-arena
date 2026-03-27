package com.aiarena.dto;

import lombok.*;
import java.util.Map;

/**
 * WebSocket battle event payload sent to subscribed clients.
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BattleEventDto {
    private String type;
    private int turn;
    private long timestamp;
    private Map<String, Object> payload;
}
