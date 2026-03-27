package com.aiarena.config;

import com.aiarena.entity.MoveEntity;
import com.aiarena.repository.MoveRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
@Order(1) // Run before AgentSeedData
public class MoveSeedData implements CommandLineRunner {

    private final MoveRepository moveRepository;

    @Override
    public void run(String... args) {
        if (moveRepository.count() > 0) return;

        List<MoveEntity> moves = List.of(
            // ─── Fire ─────────────────────────────────
            MoveEntity.builder().name("Fireball").power(25).accuracy(85).type("fire")
                .description("Hurls a ball of fire at the enemy.").build(),
            MoveEntity.builder().name("Inferno").power(40).accuracy(60).type("fire")
                .description("Engulfs the battlefield in a devastating firestorm.").build(),
            MoveEntity.builder().name("Ember").power(12).accuracy(95).type("fire")
                .description("A quick flick of flame. Reliable but weak.").build(),
            MoveEntity.builder().name("Flame Lance").power(32).accuracy(75).type("fire")
                .description("A focused beam of concentrated fire.").build(),

            // ─── Ice ──────────────────────────────────
            MoveEntity.builder().name("Ice Shard").power(20).accuracy(90).type("ice")
                .description("Launches razor-sharp shards of ice.").build(),
            MoveEntity.builder().name("Blizzard").power(35).accuracy(65).type("ice")
                .description("A devastating blizzard that engulfs the arena.").build(),
            MoveEntity.builder().name("Frost Armor").power(5).accuracy(100).type("ice")
                .description("Coats self in ice, dealing minor damage on contact.").build(),
            MoveEntity.builder().name("Glacial Spike").power(28).accuracy(80).type("ice")
                .description("A massive spike of ice erupts from the ground.").build(),

            // ─── Lightning ────────────────────────────
            MoveEntity.builder().name("Thunder Bolt").power(30).accuracy(80).type("lightning")
                .description("Calls down a bolt of lightning.").build(),
            MoveEntity.builder().name("Spark").power(10).accuracy(100).type("lightning").priority(1)
                .description("A quick electric jolt. Always hits first.").build(),
            MoveEntity.builder().name("Chain Lightning").power(22).accuracy(85).type("lightning")
                .description("An arc of electricity that leaps between targets.").build(),
            MoveEntity.builder().name("Storm Surge").power(45).accuracy(55).type("lightning")
                .description("Unleashes the full fury of a thunderstorm.").build(),

            // ─── Normal / Physical ────────────────────
            MoveEntity.builder().name("Strike").power(18).accuracy(95).type("normal")
                .description("A basic physical attack.").build(),
            MoveEntity.builder().name("Guard Break").power(30).accuracy(80).type("normal").priority(-1)
                .description("A heavy blow that bypasses defenses. Slow.").build(),
            MoveEntity.builder().name("Quick Jab").power(10).accuracy(100).type("normal").priority(2)
                .description("An extremely fast punch. Always strikes first.").build(),
            MoveEntity.builder().name("Power Slam").power(38).accuracy(70).type("normal")
                .description("A devastating full-body slam.").build(),

            // ─── Dark ─────────────────────────────────
            MoveEntity.builder().name("Shadow Bolt").power(24).accuracy(88).type("dark")
                .description("Fires a bolt of dark energy.").build(),
            MoveEntity.builder().name("Void Crush").power(42).accuracy(58).type("dark")
                .description("Compresses dark energy to devastating effect.").build(),
            MoveEntity.builder().name("Dark Pulse").power(15).accuracy(92).type("dark")
                .description("Sends a wave of dark energy at the opponent.").build(),

            // ─── Nature ───────────────────────────────
            MoveEntity.builder().name("Vine Whip").power(20).accuracy(90).type("nature")
                .description("Lashes the enemy with thorned vines.").build(),
            MoveEntity.builder().name("Earthquake").power(36).accuracy(72).type("nature")
                .description("Shakes the ground violently.").build(),
            MoveEntity.builder().name("Thorn Barrage").power(14).accuracy(95).type("nature")
                .description("Rapid-fire volley of poisoned thorns.").build()
        );

        moveRepository.saveAll(moves);
        log.info("Seeded {} predefined moves.", moves.size());
    }
}
