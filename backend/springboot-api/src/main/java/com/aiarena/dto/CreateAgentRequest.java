package com.aiarena.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.List;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class CreateAgentRequest {

    @NotBlank
    private String name;

    private String personality;

    @NotNull
    private Map<String, Integer> stats;

    @NotNull
    private List<String> moveIds;
}
