package com.aiarena.repository;

import com.aiarena.entity.MoveEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MoveRepository extends JpaRepository<MoveEntity, String> {
    List<MoveEntity> findAllByOrderByTypeAscNameAsc();
    Optional<MoveEntity> findByName(String name);
    List<MoveEntity> findByIdIn(List<String> ids);
}
