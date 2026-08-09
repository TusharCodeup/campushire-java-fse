package com.campushire.service;

import com.campushire.model.AssessmentStatus;
import com.campushire.model.Candidate;
import com.campushire.model.CandidateDraft;
import com.campushire.model.DashboardStats;
import com.campushire.repository.CandidateRepository;

import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public final class CandidateService {
    private final CandidateRepository repository;
    private final EligibilityService eligibilityService;

    public CandidateService(CandidateRepository repository, EligibilityService eligibilityService) {
        this.repository = repository;
        this.eligibilityService = eligibilityService;
    }

    public void seedDemoData() {
        register(new CandidateDraft(
                "Ananya Rao",
                "ananya.rao@example.com",
                "Starlight Institute of Technology",
                "CSE",
                8.7,
                2027,
                List.of("Java", "SQL", "React", "Git"),
                true
        ));
        register(new CandidateDraft(
                "Rahul Mehta",
                "rahul.mehta@example.com",
                "National Engineering College",
                "IT",
                7.4,
                2027,
                List.of("Java", "HTML", "CSS"),
                false
        ));
        register(new CandidateDraft(
                "Nisha Iyer",
                "nisha.iyer@example.com",
                "City College of Engineering",
                "ECE",
                8.1,
                2027,
                List.of("Java", "SQL", "JavaScript", "Spring Boot"),
                true
        ));
        updateStatus(3, AssessmentStatus.SHORTLISTED);
    }

    public Candidate register(CandidateDraft draft) {
        Candidate registered = repository.create(draft, AssessmentStatus.REGISTERED);
        AssessmentStatus initialStatus = eligibilityService.evaluate(registered).javaTrackReady()
                ? AssessmentStatus.ASSESSMENT_READY
                : AssessmentStatus.NEEDS_SETUP;
        return repository.update(registered.withStatus(initialStatus));
    }

    public List<Candidate> search(String query, AssessmentStatus status) {
        String normalizedQuery = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        return repository.findAll().stream()
                .filter(candidate -> status == null || candidate.status() == status)
                .filter(candidate -> normalizedQuery.isEmpty()
                        || candidate.name().toLowerCase(Locale.ROOT).contains(normalizedQuery)
                        || candidate.email().toLowerCase(Locale.ROOT).contains(normalizedQuery)
                        || candidate.college().toLowerCase(Locale.ROOT).contains(normalizedQuery)
                        || candidate.skills().stream().anyMatch(skill -> skill.toLowerCase(Locale.ROOT).contains(normalizedQuery)))
                .sorted(Comparator.comparing(Candidate::id))
                .collect(Collectors.toList());
    }

    public Optional<Candidate> findById(int id) {
        return repository.findById(id);
    }

    public Candidate updateStatus(int id, AssessmentStatus status) {
        Candidate candidate = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Candidate not found: " + id));
        return repository.update(candidate.withStatus(status));
    }

    public boolean delete(int id) {
        return repository.delete(id);
    }

    public DashboardStats dashboard() {
        List<Candidate> candidates = repository.findAll();
        Map<AssessmentStatus, Integer> statusCounts = new EnumMap<>(AssessmentStatus.class);
        for (AssessmentStatus status : AssessmentStatus.values()) {
            statusCounts.put(status, 0);
        }
        for (Candidate candidate : candidates) {
            statusCounts.compute(candidate.status(), (key, count) -> count == null ? 1 : count + 1);
        }

        int ready = (int) candidates.stream()
                .filter(candidate -> eligibilityService.evaluate(candidate).javaTrackReady())
                .count();
        int pending = (int) candidates.stream()
                .filter(candidate -> !candidate.systemReady())
                .count();
        double averageCgpa = candidates.stream()
                .mapToDouble(Candidate::cgpa)
                .average()
                .orElse(0);

        return new DashboardStats(candidates.size(), ready, pending, Math.round(averageCgpa * 100.0) / 100.0, statusCounts);
    }

    public EligibilityService eligibilityService() {
        return eligibilityService;
    }
}

