package com.aiarena.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "agents")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AgentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String personality;

    @Column(name = "stats_json", columnDefinition = "TEXT", nullable = false)
    private String statsJson;

    @Column(name = "move_ids_json", columnDefinition = "TEXT", nullable = false)
    private String moveIdsJson;

    @Column(name = "elo_rating")
    @Builder.Default
    private int eloRating = 1200;

    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
