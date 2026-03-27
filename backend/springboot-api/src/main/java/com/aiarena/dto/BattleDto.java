package com.aiarena.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BattleDto {
    private String id;
    private String agentAId;
    private String agentBId;
    private String winnerId;
    private String status;
    private String logJson;
}
