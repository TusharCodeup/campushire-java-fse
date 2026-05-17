package com.campushire.readiness.controller;

import com.campushire.readiness.dto.CandidateReadinessRequest;
import com.campushire.readiness.dto.EligibilityReport;
import com.campushire.readiness.service.JavaFseReadinessService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/readiness")
public class ReadinessController {
    private final JavaFseReadinessService readinessService;

    public ReadinessController(JavaFseReadinessService readinessService) {
        this.readinessService = readinessService;
    }

    @GetMapping("/health")
    Map<String, String> health() {
        return Map.of("status", "UP", "service", "readiness-service");
    }

    @PostMapping("/evaluate")
    EligibilityReport evaluate(@Valid @RequestBody CandidateReadinessRequest request) {
        return readinessService.evaluate(request);
    }
}

