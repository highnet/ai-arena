package com.aiarena.service;

import com.aiarena.dto.MoveDto;
import com.aiarena.entity.MoveEntity;
import com.aiarena.repository.MoveRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class MoveService {

    private final MoveRepository moveRepository;

    public List<MoveDto> getAllMoves() {
        return moveRepository.findAllByOrderByTypeAscNameAsc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    public MoveDto getMove(String id) {
        return moveRepository.findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new NoSuchElementException("Move not found: " + id));
    }

    public List<MoveDto> getMovesByIds(List<String> ids) {
        return moveRepository.findByIdIn(ids)
                .stream()
                .map(this::toDto)
                .toList();
    }

    public MoveDto createMove(MoveDto request) {
        MoveEntity entity = MoveEntity.builder()
                .name(request.getName())
                .power(request.getPower())
                .accuracy(request.getAccuracy())
                .priority(request.getPriority())
                .type(request.getType() != null ? request.getType() : "normal")
                .description(request.getDescription())
                .build();
        return toDto(moveRepository.save(entity));
    }

    public MoveDto updateMove(String id, MoveDto request) {
        MoveEntity entity = moveRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Move not found: " + id));
        entity.setName(request.getName());
        entity.setPower(request.getPower());
        entity.setAccuracy(request.getAccuracy());
        entity.setPriority(request.getPriority());
        entity.setType(request.getType() != null ? request.getType() : "normal");
        entity.setDescription(request.getDescription());
        return toDto(moveRepository.save(entity));
    }

    public void deleteMove(String id) {
        moveRepository.deleteById(id);
    }

    // ─── Mapping ──────────────────────────────────────────────

    public MoveDto toDto(MoveEntity entity) {
        return MoveDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .power(entity.getPower())
                .accuracy(entity.getAccuracy())
                .priority(entity.getPriority())
                .type(entity.getType())
                .description(entity.getDescription())
                .build();
    }
}
