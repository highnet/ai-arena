package com.aiarena.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "battles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BattleEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "agent_a_id", nullable = false)
    private String agentAId;

    @Column(name = "agent_b_id", nullable = false)
    private String agentBId;

    @Column(name = "winner_id")
    private String winnerId;

    @Column(nullable = false)
    @Builder.Default
    private String status = "pending";

    @Column(name = "log_json", columnDefinition = "TEXT")
    private String logJson;

    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
