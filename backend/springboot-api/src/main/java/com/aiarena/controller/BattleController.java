package com.aiarena.controller;

import com.aiarena.dto.BattleDto;
import com.aiarena.dto.QueueBattleRequest;
import com.aiarena.service.BattleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/battles")
@RequiredArgsConstructor
public class BattleController {

    private final BattleService battleService;

    @GetMapping
    public List<BattleDto> getAllBattles() {
        return battleService.getAllBattles();
    }

    @GetMapping("/{id}")
    public BattleDto getBattle(@PathVariable String id) {
        return battleService.getBattle(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BattleDto queueBattle(@Valid @RequestBody QueueBattleRequest request) {
        return battleService.queueBattle(request);
    }
}
