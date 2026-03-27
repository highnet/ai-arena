package com.aiarena.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class QueueBattleRequest {

    @NotBlank
    private String agentAId;

    @NotBlank
    private String agentBId;
}
