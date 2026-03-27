package com.aiarena.service;

import com.aiarena.dto.BattleDto;
import com.aiarena.dto.BattleEventDto;
import com.aiarena.dto.QueueBattleRequest;
import com.aiarena.entity.BattleEntity;
import com.aiarena.repository.BattleRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@Slf4j
public class BattleService {

    private final BattleRepository battleRepository;
    private final AgentService agentService;
    private final InferenceService inferenceService;
    private final WebSocketService webSocketService;
    private final BattleExecutor battleExecutor;
    private final ObjectMapper objectMapper;

    public BattleService(
            BattleRepository battleRepository,
            AgentService agentService,
            InferenceService inferenceService,
            WebSocketService webSocketService,
            @Lazy BattleExecutor battleExecutor,
            ObjectMapper objectMapper
    ) {
        this.battleRepository = battleRepository;
        this.agentService = agentService;
        this.inferenceService = inferenceService;
        this.webSocketService = webSocketService;
        this.battleExecutor = battleExecutor;
        this.objectMapper = objectMapper;
    }

    public List<BattleDto> getAllBattles() {
        return battleRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    public BattleDto getBattle(String id) {
        return battleRepository.findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new NoSuchElementException("Battle not found: " + id));
    }

    public BattleDto queueBattle(QueueBattleRequest request) {
        // Validate agents exist
        agentService.getAgent(request.getAgentAId());
        agentService.getAgent(request.getAgentBId());

        BattleEntity entity = BattleEntity.builder()
                .agentAId(request.getAgentAId())
                .agentBId(request.getAgentBId())
                .status("pending")
                .build();

        BattleEntity saved = battleRepository.save(entity);

        // Start the battle asynchronously via separate bean (Spring AOP proxy)
        battleExecutor.executeBattleAsync(saved.getId());

        return toDto(saved);
    }

    /**
     * Execute the battle loop. Called by BattleExecutor from an @Async context.
     */
    public void executeBattle(String battleId) {
        BattleEntity battle = battleRepository.findById(battleId).orElse(null);
        if (battle == null) return;

        try {
            battle.setStatus("active");
            battleRepository.save(battle);

            var agentA = agentService.getAgent(battle.getAgentAId());
            var agentB = agentService.getAgent(battle.getAgentBId());

            log.info("Battle {} starting: {} vs {}", battleId, agentA.getName(), agentB.getName());

            // Send battle.start event
            webSocketService.sendBattleEvent(battleId, BattleEventDto.builder()
                    .type("battle.start")
                    .turn(0)
                    .timestamp(System.currentTimeMillis())
                    .payload(Map.of(
                            "battleId", battleId,
                            "agentA", Map.of("id", agentA.getId(), "name", agentA.getName()),
                            "agentB", Map.of("id", agentB.getId(), "name", agentB.getName())
                    ))
                    .build());

            // Initialize battle state
            int maxTurns = 50;
            int currentHpA = agentA.getStats().getOrDefault("hp", 100);
            int currentHpB = agentB.getStats().getOrDefault("hp", 100);
            int maxHpA = currentHpA;
            int maxHpB = currentHpB;
            int attackA = agentA.getStats().getOrDefault("attack", 10);
            int attackB = agentB.getStats().getOrDefault("attack", 10);
            int defenseA = agentA.getStats().getOrDefault("defense", 10);
            int defenseB = agentB.getStats().getOrDefault("defense", 10);

            List<Map<String, Object>> logEntries = new ArrayList<>();

            for (int turn = 1; turn <= maxTurns; turn++) {
                if (currentHpA <= 0 || currentHpB <= 0) break;

                log.info("Battle {} — Turn {} | {} HP:{}/{} | {} HP:{}/{}",
                        battleId, turn,
                        agentA.getName(), currentHpA, maxHpA,
                        agentB.getName(), currentHpB, maxHpB);

                // Request inference for Agent A
                var responseA = inferenceService.requestAction(
                        agentA, currentHpA, maxHpA,
                        attackA, defenseA, agentA.getStats().getOrDefault("speed", 10),
                        agentB.getName(), currentHpB, maxHpB,
                        attackB, defenseB, agentB.getStats().getOrDefault("speed", 10));
                log.info("  {} → {} (pow:{}) — \"{}\"",
                        agentA.getName(), responseA.getMoveName(), responseA.getPower(),
                        truncate(responseA.getReasoning(), 80));

                // Request inference for Agent B
                var responseB = inferenceService.requestAction(
                        agentB, currentHpB, maxHpB,
                        attackB, defenseB, agentB.getStats().getOrDefault("speed", 10),
                        agentA.getName(), currentHpA, maxHpA,
                        attackA, defenseA, agentA.getStats().getOrDefault("speed", 10));
                log.info("  {} → {} (pow:{}) — \"{}\"",
                        agentB.getName(), responseB.getMoveName(), responseB.getPower(),
                        truncate(responseB.getReasoning(), 80));

                // Send reasoning events
                webSocketService.sendBattleEvent(battleId, BattleEventDto.builder()
                        .type("battle.reasoning")
                        .turn(turn)
                        .timestamp(System.currentTimeMillis())
                        .payload(Map.of("agentId", agentA.getId(), "agentName", agentA.getName(),
                                "reasoning", responseA.getReasoning(), "move", responseA.getMoveName()))
                        .build());

                webSocketService.sendBattleEvent(battleId, BattleEventDto.builder()
                        .type("battle.reasoning")
                        .turn(turn)
                        .timestamp(System.currentTimeMillis())
                        .payload(Map.of("agentId", agentB.getId(), "agentName", agentB.getName(),
                                "reasoning", responseB.getReasoning(), "move", responseB.getMoveName()))
                        .build());

                // Resolve damage: power + attack - defense + random variance, min 1
                int damageToB = Math.max(1, responseA.getPower() + attackA - defenseB +
                        (int)(Math.random() * 5 - 2));
                int damageToA = Math.max(1, responseB.getPower() + attackB - defenseA +
                        (int)(Math.random() * 5 - 2));

                currentHpB = Math.max(0, currentHpB - damageToB);
                currentHpA = Math.max(0, currentHpA - damageToA);

                // Damage events
                webSocketService.sendBattleEvent(battleId, BattleEventDto.builder()
                        .type("battle.damage")
                        .turn(turn)
                        .timestamp(System.currentTimeMillis())
                        .payload(Map.of(
                                "attackerId", agentA.getId(), "attackerName", agentA.getName(),
                                "defenderId", agentB.getId(), "defenderName", agentB.getName(),
                                "move", responseA.getMoveName(),
                                "damage", damageToB, "remainingHp", currentHpB))
                        .build());

                webSocketService.sendBattleEvent(battleId, BattleEventDto.builder()
                        .type("battle.damage")
                        .turn(turn)
                        .timestamp(System.currentTimeMillis())
                        .payload(Map.of(
                                "attackerId", agentB.getId(), "attackerName", agentB.getName(),
                                "defenderId", agentA.getId(), "defenderName", agentA.getName(),
                                "move", responseB.getMoveName(),
                                "damage", damageToA, "remainingHp", currentHpA))
                        .build());

                // Build turn log entry
                Map<String, Object> turnLog = new LinkedHashMap<>();
                turnLog.put("turn", turn);
                turnLog.put("agentA", Map.of(
                        "name", agentA.getName(),
                        "reasoning", responseA.getReasoning(),
                        "move", responseA.getMoveName(),
                        "damage", damageToB,
                        "hpAfter", currentHpA));
                turnLog.put("agentB", Map.of(
                        "name", agentB.getName(),
                        "reasoning", responseB.getReasoning(),
                        "move", responseB.getMoveName(),
                        "damage", damageToA,
                        "hpAfter", currentHpB));
                logEntries.add(turnLog);

                // Persist intermediate log so frontend can poll progress
                battle.setLogJson(objectMapper.writeValueAsString(logEntries));
                battleRepository.save(battle);

                // Delay between turns for spectators
                Thread.sleep(1500);
            }

            // Determine winner
            String winnerId = null;
            String winnerName = null;
            if (currentHpA > currentHpB) {
                winnerId = agentA.getId();
                winnerName = agentA.getName();
            } else if (currentHpB > currentHpA) {
                winnerId = agentB.getId();
                winnerName = agentB.getName();
            }

            battle.setWinnerId(winnerId);
            battle.setStatus("completed");
            battle.setLogJson(objectMapper.writeValueAsString(logEntries));
            battleRepository.save(battle);

            // Update ELO ratings
            if (winnerId != null) {
                String loserId = winnerId.equals(agentA.getId()) ? agentB.getId() : agentA.getId();
                agentService.updateElo(winnerId, loserId);
            }

            // Send battle.end event
            webSocketService.sendBattleEvent(battleId, BattleEventDto.builder()
                    .type("battle.end")
                    .turn(0)
                    .timestamp(System.currentTimeMillis())
                    .payload(Map.of(
                            "winnerId", winnerId != null ? winnerId : "",
                            "winnerName", winnerName != null ? winnerName : "Draw",
                            "reason", winnerId != null ? "KO" : "Draw"))
                    .build());

            log.info("Battle {} completed. Winner: {}", battleId, winnerName != null ? winnerName : "Draw");

        } catch (Exception e) {
            log.error("Battle {} failed: {}", battleId, e.getMessage(), e);
            battle.setStatus("error");
            battleRepository.save(battle);
        }
    }

    private BattleDto toDto(BattleEntity entity) {
        return BattleDto.builder()
                .id(entity.getId())
                .agentAId(entity.getAgentAId())
                .agentBId(entity.getAgentBId())
                .winnerId(entity.getWinnerId())
                .status(entity.getStatus())
                .logJson(entity.getLogJson())
                .build();
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }
}
