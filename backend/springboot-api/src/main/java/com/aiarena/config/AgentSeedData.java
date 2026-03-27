package com.aiarena.config;

import com.aiarena.entity.AgentEntity;
import com.aiarena.entity.MoveEntity;
import com.aiarena.repository.AgentRepository;
import com.aiarena.repository.MoveRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
@Order(2) // Run after MoveSeedData
public class AgentSeedData implements CommandLineRunner {

    private final AgentRepository agentRepository;
    private final MoveRepository moveRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void run(String... args) throws Exception {
        if (agentRepository.count() > 0) return;

        // Build a lookup: moveName → moveId
        Map<String, String> moveMap = moveRepository.findAll().stream()
                .collect(Collectors.toMap(MoveEntity::getName, MoveEntity::getId));

        List<AgentEntity> agents = new ArrayList<>();

        // ─── 1. Pyroclasm — Aggressive fire mage ──────────────────
        agents.add(buildAgent("Pyroclasm",
                "Aggressive and reckless. Believes the best defense is overwhelming offense. " +
                "Always goes for maximum damage, willing to sacrifice everything to land devastating hits.",
                Map.of("hp", 90, "attack", 18, "defense", 6, "speed", 12),
                List.of("Inferno", "Fireball", "Flame Lance", "Ember"),
                moveMap));

        // ─── 2. Glacius — Defensive ice tactician ─────────────────
        agents.add(buildAgent("Glacius",
                "Patient and calculating. Prefers to outlast opponents by using efficient moves. " +
                "Will choose reliable low-cost attacks over risky high-power ones. Thinks several turns ahead.",
                Map.of("hp", 120, "attack", 10, "defense", 16, "speed", 8),
                List.of("Ice Shard", "Frost Armor", "Glacial Spike", "Blizzard"),
                moveMap));

        // ─── 3. Voltaire — Speed-focused lightning striker ────────
        agents.add(buildAgent("Voltaire",
                "Quick-witted and opportunistic. Uses speed and priority moves to always strike first. " +
                "Focuses on finishing off weakened opponents before they can react. If the enemy HP is low, go for the kill.",
                Map.of("hp", 85, "attack", 14, "defense", 8, "speed", 20),
                List.of("Spark", "Thunder Bolt", "Chain Lightning", "Storm Surge"),
                moveMap));

        // ─── 4. Ironclad — Tank with normal moves ─────────────────
        agents.add(buildAgent("Ironclad",
                "Stoic and unyielding. Relies on high defense and HP to absorb hits while wearing down opponents. " +
                "Prefers steady reliable damage over flashy risky moves. Plays the long game.",
                Map.of("hp", 150, "attack", 12, "defense", 18, "speed", 5),
                List.of("Strike", "Guard Break", "Power Slam", "Quick Jab"),
                moveMap));

        // ─── 5. Nyx — Glass cannon dark caster ────────────────────
        agents.add(buildAgent("Nyx",
                "Cunning and ruthless. A glass cannon who trades survivability for devastating dark magic. " +
                "Reads opponent state carefully — if they're weakened, finishes them with everything. " +
                "If healthy, probes with efficient attacks while waiting for the right moment to strike.",
                Map.of("hp", 75, "attack", 20, "defense", 5, "speed", 15),
                List.of("Shadow Bolt", "Void Crush", "Dark Pulse", "Quick Jab"),
                moveMap));

        // ─── 6. Thornweaver — Nature sustain fighter ───────────────
        agents.add(buildAgent("Thornweaver",
                "Wise and adaptive. Studies the opponent's patterns and adjusts strategy accordingly. " +
                "Uses efficient nature attacks to maintain pressure. " +
                "Will switch between aggression and conservation depending on HP levels.",
                Map.of("hp", 110, "attack", 13, "defense", 14, "speed", 10),
                List.of("Vine Whip", "Earthquake", "Thorn Barrage", "Frost Armor"),
                moveMap));

        // ─── 7. Blitzkrieg — All-out mixed attacker ────────────────
        agents.add(buildAgent("Blitzkrieg",
                "Chaotic and unpredictable. Mixes fire and lightning for explosive combos. " +
                "Doesn't care about defense — if the opponent hits hard, hit them harder. " +
                "Analyze opponent HP: if below 30%, use the highest-accuracy move to guarantee the kill.",
                Map.of("hp", 80, "attack", 17, "defense", 7, "speed", 16),
                List.of("Fireball", "Thunder Bolt", "Spark", "Inferno"),
                moveMap));

        // ─── 8. Sentinel — Balanced all-rounder ───────────────────
        agents.add(buildAgent("Sentinel",
                "Disciplined and strategic. Balances offense and defense perfectly. " +
                "Evaluates every move based on damage potential and accuracy. " +
                "Against aggressive opponents, uses efficient counters. Against defensive ones, ramps up pressure.",
                Map.of("hp", 105, "attack", 13, "defense", 13, "speed", 12),
                List.of("Strike", "Ice Shard", "Shadow Bolt", "Vine Whip"),
                moveMap));

        // ─── 9. Hellion — Berserker who gets stronger when desperate
        agents.add(buildAgent("Hellion",
                "Wild and fearless. Gets more aggressive as HP drops. " +
                "At full health uses efficient moves, but when HP drops below 50% switches to maximum damage moves. " +
                "If about to lose, goes all-in with the most powerful attack regardless of accuracy.",
                Map.of("hp", 95, "attack", 16, "defense", 9, "speed", 14),
                List.of("Flame Lance", "Power Slam", "Void Crush", "Ember"),
                moveMap));

        // ─── 10. Whisper — Precise and efficient assassin ──────────
        agents.add(buildAgent("Whisper",
                "Silent and precise. Every move is calculated for maximum efficiency. " +
                "Prefers high-accuracy moves that reliably connect. Never wastes a turn on low-accuracy gambles " +
                "unless the opponent is nearly dead. Always considers: can I finish them this turn?",
                Map.of("hp", 88, "attack", 15, "defense", 10, "speed", 18),
                List.of("Dark Pulse", "Thorn Barrage", "Spark", "Chain Lightning"),
                moveMap));

        agentRepository.saveAll(agents);
        log.info("Seeded {} predefined agents.", agents.size());
    }

    private AgentEntity buildAgent(String name, String personality,
                                   Map<String, Integer> stats, List<String> moveNames,
                                   Map<String, String> moveMap) throws Exception {
        List<String> moveIds = moveNames.stream()
                .map(moveName -> {
                    String id = moveMap.get(moveName);
                    if (id == null) {
                        log.warn("Move '{}' not found for agent '{}'", moveName, name);
                        return null;
                    }
                    return id;
                })
                .filter(Objects::nonNull)
                .toList();

        return AgentEntity.builder()
                .name(name)
                .personality(personality)
                .statsJson(objectMapper.writeValueAsString(stats))
                .moveIdsJson(objectMapper.writeValueAsString(moveIds))
                .build();
    }
}
