package com.aiarena.service;

import com.aiarena.dto.*;
import com.aiarena.entity.AgentEntity;
import com.aiarena.repository.AgentRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class AgentService {

    private final AgentRepository agentRepository;
    private final MoveService moveService;
    private final ObjectMapper objectMapper;

    public List<AgentDto> getAllAgents() {
        return agentRepository.findAllByOrderByEloRatingDesc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    public AgentDto getAgent(String id) {
        return agentRepository.findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new NoSuchElementException("Agent not found: " + id));
    }

    public AgentDto createAgent(CreateAgentRequest request) {
        try {
            AgentEntity entity = AgentEntity.builder()
                    .name(request.getName())
                    .personality(request.getPersonality())
                    .statsJson(objectMapper.writeValueAsString(request.getStats()))
                    .moveIdsJson(objectMapper.writeValueAsString(request.getMoveIds()))
                    .build();

            return toDto(agentRepository.save(entity));
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize agent data", e);
        }
    }

    public AgentDto updateAgent(String id, CreateAgentRequest request) {
        AgentEntity entity = agentRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Agent not found: " + id));

        try {
            entity.setName(request.getName());
            entity.setPersonality(request.getPersonality());
            entity.setStatsJson(objectMapper.writeValueAsString(request.getStats()));
            entity.setMoveIdsJson(objectMapper.writeValueAsString(request.getMoveIds()));
            return toDto(agentRepository.save(entity));
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize agent data", e);
        }
    }

    public void deleteAgent(String id) {
        agentRepository.deleteById(id);
    }

    public void updateElo(String winnerId, String loserId) {
        AgentEntity winner = agentRepository.findById(winnerId).orElse(null);
        AgentEntity loser = agentRepository.findById(loserId).orElse(null);
        if (winner == null || loser == null) return;

        int K = 32;
        double expectedWinner = 1.0 / (1.0 + Math.pow(10, (loser.getEloRating() - winner.getEloRating()) / 400.0));
        double expectedLoser = 1.0 - expectedWinner;

        winner.setEloRating((int) Math.round(winner.getEloRating() + K * (1 - expectedWinner)));
        loser.setEloRating((int) Math.round(loser.getEloRating() + K * (0 - expectedLoser)));

        agentRepository.saveAll(List.of(winner, loser));
    }

    // ─── Mapping ──────────────────────────────────────────────

    private AgentDto toDto(AgentEntity entity) {
        try {
            Map<String, Integer> stats = objectMapper.readValue(
                    entity.getStatsJson(), new TypeReference<>() {});
            List<String> moveIds = objectMapper.readValue(
                    entity.getMoveIdsJson(), new TypeReference<>() {});

            // Resolve move IDs to full MoveDto objects
            List<MoveDto> moves = moveService.getMovesByIds(moveIds);

            return AgentDto.builder()
                    .id(entity.getId())
                    .name(entity.getName())
                    .personality(entity.getPersonality())
                    .stats(stats)
                    .moves(moves)
                    .eloRating(entity.getEloRating())
                    .build();
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to deserialize agent data", e);
        }
    }
}
