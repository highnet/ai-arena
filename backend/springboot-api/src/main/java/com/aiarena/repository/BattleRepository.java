package com.aiarena.repository;

import com.aiarena.entity.BattleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BattleRepository extends JpaRepository<BattleEntity, String> {
    List<BattleEntity> findAllByOrderByCreatedAtDesc();
    List<BattleEntity> findByAgentAIdOrAgentBId(String agentAId, String agentBId);
    List<BattleEntity> findByStatus(String status);
}
