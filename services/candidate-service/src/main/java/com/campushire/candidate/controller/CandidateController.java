package com.campushire.candidate.controller;

import com.campushire.candidate.dto.CandidateCreateRequest;
import com.campushire.candidate.dto.CandidateResponse;
import com.campushire.candidate.dto.DashboardStats;
import com.campushire.candidate.dto.EligibilityReport;
import com.campushire.candidate.dto.StatusUpdateRequest;
import com.campushire.candidate.service.CandidateApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:5173}")
public class CandidateController {
    private final CandidateApplicationService candidateService;

    public CandidateController(CandidateApplicationService candidateService) {
        this.candidateService = candidateService;
    }

    @GetMapping("/health")
    Map<String, String> health() {
        return Map.of("status", "UP", "service", "candidate-service");
    }

    @GetMapping("/dashboard")
    DashboardStats dashboard() {
        return candidateService.dashboard();
    }

    @GetMapping("/candidates")
    List<CandidateResponse> candidates(@RequestParam(defaultValue = "") String q,
                                       @RequestParam(required = false) String status) {
        return candidateService.search(q, status);
    }

    @PostMapping("/candidates")
    @ResponseStatus(HttpStatus.CREATED)
    CandidateResponse register(@Valid @RequestBody CandidateCreateRequest request) {
        return candidateService.register(request);
    }

    @GetMapping("/candidates/{id}")
    CandidateResponse candidate(@PathVariable Long id) {
        return candidateService.findById(id);
    }

    @GetMapping("/candidates/{id}/eligibility")
    EligibilityReport eligibility(@PathVariable Long id) {
        return candidateService.eligibility(id);
    }

    @PatchMapping("/candidates/{id}/status")
    CandidateResponse updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return candidateService.updateStatus(id, request.status());
    }

    @DeleteMapping("/candidates/{id}")
    Map<String, Boolean> delete(@PathVariable Long id) {
        candidateService.delete(id);
        return Map.of("deleted", true);
    }
}

