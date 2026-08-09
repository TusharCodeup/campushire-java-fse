package com.campushire.candidate.service;

import com.campushire.candidate.client.ReadinessClient;
import com.campushire.candidate.domain.AssessmentStatus;
import com.campushire.candidate.domain.CandidateEntity;
import com.campushire.candidate.dto.CandidateCreateRequest;
import com.campushire.candidate.dto.CandidateResponse;
import com.campushire.candidate.dto.DashboardStats;
import com.campushire.candidate.dto.EligibilityReport;
import com.campushire.candidate.repository.CandidateRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CandidateApplicationService {
    private final CandidateRepository candidateRepository;
    private final ReadinessClient readinessClient;

    public CandidateApplicationService(CandidateRepository candidateRepository, ReadinessClient readinessClient) {
        this.candidateRepository = candidateRepository;
        this.readinessClient = readinessClient;
    }

    @Transactional
    public CandidateResponse register(CandidateCreateRequest request) {
        if (candidateRepository.existsByEmailIgnoreCase(request.email())) {
            throw new IllegalArgumentException("Candidate email already exists");
        }

        CandidateEntity candidate = new CandidateEntity(
                request.name().trim(),
                request.email().trim().toLowerCase(Locale.ROOT),
                request.college().trim(),
                request.branch().trim(),
                request.cgpa(),
                request.graduationYear(),
                normalizeSkills(request.skills()),
                request.systemReady()
        );

        CandidateEntity saved = candidateRepository.save(candidate);
        EligibilityReport report = readinessClient.evaluate(saved);
        saved.setStatus(report.javaTrackReady() ? AssessmentStatus.ASSESSMENT_READY : AssessmentStatus.NEEDS_SETUP);
        return CandidateResponse.from(saved, report);
    }

    public List<CandidateResponse> search(String query, String status) {
        String safeQuery = query == null ? "" : query.trim();
        AssessmentStatus parsedStatus = parseStatus(status);
        return candidateRepository.search(safeQuery, parsedStatus).stream()
                .map(candidate -> CandidateResponse.from(candidate, readinessClient.evaluate(candidate)))
                .toList();
    }

    public CandidateResponse findById(Long id) {
        CandidateEntity candidate = getCandidate(id);
        return CandidateResponse.from(candidate, readinessClient.evaluate(candidate));
    }

    public EligibilityReport eligibility(Long id) {
        return readinessClient.evaluate(getCandidate(id));
    }

    @Transactional
    public CandidateResponse updateStatus(Long id, String status) {
        CandidateEntity candidate = getCandidate(id);
        candidate.setStatus(AssessmentStatus.valueOf(status.trim().toUpperCase(Locale.ROOT)));
        return CandidateResponse.from(candidate, readinessClient.evaluate(candidate));
    }

    @Transactional
    public void delete(Long id) {
        if (!candidateRepository.existsById(id)) {
            throw new IllegalArgumentException("Candidate not found: " + id);
        }
        candidateRepository.deleteById(id);
    }

    public DashboardStats dashboard() {
        List<CandidateEntity> candidates = candidateRepository.findAll();
        long ready = candidates.stream()
                .filter(candidate -> readinessClient.evaluate(candidate).javaTrackReady())
                .count();
        long setupPending = candidates.stream().filter(candidate -> !candidate.isSystemReady()).count();
        double averageCgpa = candidates.stream()
                .mapToDouble(CandidateEntity::getCgpa)
                .average()
                .orElse(0);

        Map<String, Long> statusCounts = Arrays.stream(AssessmentStatus.values())
                .collect(Collectors.toMap(
                        AssessmentStatus::name,
                        status -> 0L,
                        (left, right) -> left,
                        LinkedHashMap::new
                ));
        candidates.stream()
                .collect(Collectors.groupingBy(candidate -> candidate.getStatus().name(), LinkedHashMap::new, Collectors.counting()))
                .forEach(statusCounts::put);

        return new DashboardStats(
                candidates.size(),
                ready,
                setupPending,
                Math.round(averageCgpa * 100.0) / 100.0,
                statusCounts
        );
    }

    private CandidateEntity getCandidate(Long id) {
        return candidateRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Candidate not found: " + id));
    }

    private AssessmentStatus parseStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        return AssessmentStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
    }

    private LinkedHashSet<String> normalizeSkills(List<String> skills) {
        return skills.stream()
                .map(String::trim)
                .filter(skill -> !skill.isBlank())
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }
}

