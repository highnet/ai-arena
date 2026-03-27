package com.aiarena.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "moves")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MoveEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private int power;

    @Column(nullable = false)
    private int accuracy;

    @Column(nullable = false)
    @Builder.Default
    private int priority = 0;

    @Column(nullable = false)
    @Builder.Default
    private String type = "normal";

    @Column(columnDefinition = "TEXT")
    private String description;
}
