package com.aiarena.controller;

import com.aiarena.dto.AgentDto;
import com.aiarena.dto.CreateAgentRequest;
import com.aiarena.service.AgentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agents")
@RequiredArgsConstructor
public class AgentController {

    private final AgentService agentService;

    @GetMapping
    public List<AgentDto> getAllAgents() {
        return agentService.getAllAgents();
    }

    @GetMapping("/{id}")
    public AgentDto getAgent(@PathVariable String id) {
        return agentService.getAgent(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AgentDto createAgent(@Valid @RequestBody CreateAgentRequest request) {
        return agentService.createAgent(request);
    }

    @PutMapping("/{id}")
    public AgentDto updateAgent(@PathVariable String id, @Valid @RequestBody CreateAgentRequest request) {
        return agentService.updateAgent(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAgent(@PathVariable String id) {
        agentService.deleteAgent(id);
    }
}
