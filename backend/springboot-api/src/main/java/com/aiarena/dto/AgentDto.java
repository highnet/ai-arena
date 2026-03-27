package com.aiarena.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AgentDto {
    private String id;
    private String name;
    private String personality;
    private Map<String, Integer> stats;
    private List<MoveDto> moves;
    private int eloRating;
}
