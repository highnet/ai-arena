package com.aiarena.controller;

import com.aiarena.dto.MoveDto;
import com.aiarena.service.MoveService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/moves")
@RequiredArgsConstructor
public class MoveController {

    private final MoveService moveService;

    @GetMapping
    public List<MoveDto> getAllMoves() {
        return moveService.getAllMoves();
    }

    @GetMapping("/{id}")
    public MoveDto getMove(@PathVariable String id) {
        return moveService.getMove(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MoveDto createMove(@RequestBody MoveDto request) {
        return moveService.createMove(request);
    }

    @PutMapping("/{id}")
    public MoveDto updateMove(@PathVariable String id, @RequestBody MoveDto request) {
        return moveService.updateMove(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMove(@PathVariable String id) {
        moveService.deleteMove(id);
    }
}
