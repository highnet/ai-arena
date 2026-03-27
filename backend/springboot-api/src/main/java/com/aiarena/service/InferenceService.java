package com.aiarena.service;

import com.aiarena.dto.AgentDto;
import com.aiarena.dto.MoveDto;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;

@Service
@Slf4j
public class InferenceService {

    private final RestClient restClient;
    private final String model;
    private final int maxTokens;
    private final double temperature;

    public InferenceService(
            @Value("${app.inference.base-url}") String baseUrl,
            @Value("${app.inference.model}") String model,
            @Value("${app.inference.max-tokens}") int maxTokens,
            @Value("${app.inference.temperature}") double temperature
    ) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
        this.model = model;
        this.maxTokens = maxTokens;
        this.temperature = temperature;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor
    public static class InferenceResult {
        private String reasoning;
        private String moveName;
        private int power;
    }

    public InferenceResult requestAction(
            AgentDto agent, int currentHp, int maxHp,
            int attack, int defense, int speed,
            String enemyName, int enemyHp, int enemyMaxHp,
            int enemyAttack, int enemyDefense, int enemySpeed
    ) {
        try {
            String prompt = buildPrompt(agent, currentHp, maxHp,
                    attack, defense, speed,
                    enemyName, enemyHp, enemyMaxHp,
                    enemyAttack, enemyDefense, enemySpeed);

            // Call Ollama API
            Map<String, Object> requestBody = Map.of(
                    "model", model,
                    "prompt", prompt,
                    "stream", false,
                    "options", Map.of(
                            "num_predict", maxTokens,
                            "temperature", temperature
                    )
            );

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient.post()
                    .uri("/api/generate")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(Map.class);

            if (response != null && response.containsKey("response")) {
                String raw = (String) response.get("response");
                return parseResponse(raw, agent.getMoves());
            }
        } catch (Exception e) {
            log.warn("Inference failed for agent {}: {}. Using fallback.", agent.getName(), e.getMessage());
        }

        // Fallback: pick a random move
        return fallbackAction(agent);
    }

    private String buildPrompt(AgentDto agent, int hp, int maxHp,
                               int attack, int defense, int speed,
                               String enemyName, int enemyHp, int enemyMaxHp,
                               int enemyAttack, int enemyDefense, int enemySpeed) {
        StringBuilder movesStr = new StringBuilder();

        for (int i = 0; i < agent.getMoves().size(); i++) {
            MoveDto m = agent.getMoves().get(i);
            String line = String.format("  %d) id=\"%s\" name=\"%s\" power=%d accuracy=%d%% type=%s priority=%d\n",
                    i + 1, m.getId(), m.getName(), m.getPower(), m.getAccuracy(),
                    m.getType() != null ? m.getType() : "normal", m.getPriority());
            movesStr.append(line);
        }

        int hpPercent = maxHp > 0 ? (hp * 100 / maxHp) : 0;
        int enemyHpPercent = enemyMaxHp > 0 ? (enemyHp * 100 / enemyMaxHp) : 0;

        return String.format("""
                You are "%s", an AI battle agent. Your personality: %s
                
                ═══ BATTLEFIELD STATUS ═══
                
                YOU (%s):
                  HP: %d/%d (%d%%) | ATK: %d | DEF: %d | SPD: %d
                
                OPPONENT (%s):
                  HP: %d/%d (%d%%) | ATK: %d | DEF: %d | SPD: %d
                
                ═══ YOUR AVAILABLE MOVES ═══
                %s
                ═══ STRATEGIC ANALYSIS INSTRUCTIONS ═══
                
                Think step-by-step before choosing your move:
                
                1. ASSESS THE SITUATION: How healthy are you vs your opponent? Who is winning?
                   - Your HP is at %d%%. Opponent HP is at %d%%.
                
                2. CONSIDER OPPONENT'S LIKELY RESPONSE: Given their stats (ATK:%d, DEF:%d, SPD:%d), what might they do?
                   - If their attack is high, they might go for heavy damage.
                   - If their HP is low, they might use a desperate powerful move.
                
                3. EVALUATE YOUR OPTIONS:
                   - High-power moves deal more damage but may have low accuracy.
                   - Low-power moves are more reliable and consistent.
                   - Priority moves go first regardless of speed — useful for finishing off a low-HP opponent.
                   - Consider: can you finish them this turn? If so, prioritize accuracy over raw power.
                
                4. THINK AHEAD: What happens AFTER this turn?
                   - If the opponent survives, how much damage might they deal back?
                   - Is it worth using a big risky move now or a reliable one to chip away?
                
                5. MAKE YOUR DECISION: Pick the move that gives you the best chance to win.
                
                Respond with ONLY valid JSON. Your reasoning should show your strategic thinking about the opponent's state and your plan.
                Format: {"reasoning": "<your detailed strategic analysis>", "action": "<move_id>"}
                
                Your response (JSON only):""",
                agent.getName(),
                agent.getPersonality() != null ? agent.getPersonality() : "Aggressive fighter",
                agent.getName(),
                hp, maxHp, hpPercent, attack, defense, speed,
                enemyName,
                enemyHp, enemyMaxHp, enemyHpPercent, enemyAttack, enemyDefense, enemySpeed,
                movesStr.toString(),
                hpPercent, enemyHpPercent,
                enemyAttack, enemyDefense, enemySpeed);
    }

    private InferenceResult parseResponse(String raw, List<MoveDto> moves) {
        log.debug("Raw inference response: {}", raw);

        // Strategy 1: Regex extraction for individual fields (most robust)
        String reasoning = null;
        String actionId = null;

        // Try extracting from JSON with regex first (handles messy JSON well)
        var reasoningPattern = java.util.regex.Pattern.compile("\"reasoning\"\\s*:\\s*\"([^\"]+)\"");
        var actionPattern = java.util.regex.Pattern.compile("\"action\"\\s*:\\s*\"([^\"]+)\"");
        var reasoningMatcher = reasoningPattern.matcher(raw);
        var actionMatcher = actionPattern.matcher(raw);

        if (reasoningMatcher.find()) reasoning = reasoningMatcher.group(1);
        if (actionMatcher.find()) actionId = actionMatcher.group(1);

        // Strategy 2: Full JSON parse if regex didn't get both
        if (reasoning == null || actionId == null) {
            try {
                int start = raw.indexOf('{');
                int end = raw.lastIndexOf('}');
                if (start >= 0 && end > start) {
                    String json = raw.substring(start, end + 1);
                    var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                    @SuppressWarnings("unchecked")
                    Map<String, Object> parsed = mapper.readValue(json, Map.class);
                    if (reasoning == null) reasoning = String.valueOf(parsed.getOrDefault("reasoning", "No reasoning"));
                    if (actionId == null) actionId = String.valueOf(parsed.getOrDefault("action", ""));
                }
            } catch (Exception e) {
                log.debug("JSON parse fallback also failed: {}", e.getMessage());
            }
        }

        // Find matching move by id or name
        if (actionId != null && !actionId.isEmpty()) {
            final String fActionId = actionId;
            MoveDto selectedMove = moves.stream()
                    .filter(m -> m.getId().equalsIgnoreCase(fActionId)
                            || m.getName().equalsIgnoreCase(fActionId))
                    .findFirst()
                    .orElse(null);

            if (selectedMove != null) {
                return new InferenceResult(
                        reasoning != null ? reasoning : "No reasoning provided",
                        selectedMove.getName(), selectedMove.getPower());
            }
            log.warn("Move id '{}' not found in agent moves, falling back to first move", actionId);
        }

        // Fallback: first move
        MoveDto fallback = moves.get(0);
        return new InferenceResult(
                reasoning != null ? reasoning : "Couldn't parse response, using default.",
                fallback.getName(), fallback.getPower());
    }

    private InferenceResult fallbackAction(AgentDto agent) {
        List<MoveDto> moves = agent.getMoves();
        MoveDto move = moves.get(new Random().nextInt(moves.size()));
        return new InferenceResult("Fallback: random move selected.", move.getName(), move.getPower());
    }
}
