package com.aiarena.service;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Separate bean for async battle execution.
 * Spring @Async requires the call to go through the proxy,
 * so the async method must live in a different bean than the caller.
 */
@Service
@RequiredArgsConstructor
public class BattleExecutor {

    private final BattleService battleService;

    @Async
    public void executeBattleAsync(String battleId) {
        battleService.executeBattle(battleId);
    }
}
