package com.aiarena.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MoveDto {
    private String id;
    private String name;
    private int power;
    private int accuracy;
    private int priority;
    private String type;
    private String description;
}
