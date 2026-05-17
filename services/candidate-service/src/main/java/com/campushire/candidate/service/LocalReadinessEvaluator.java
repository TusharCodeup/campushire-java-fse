package com.campushire.candidate.service;

import com.campushire.candidate.dto.EligibilityReport;
import com.campushire.candidate.dto.ReadinessEvaluationRequest;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class LocalReadinessEvaluator {
    private static final double MINIMUM_CGPA = 6.5;
    private static final int TARGET_GRADUATION_YEAR = 2027;
    private static final Set<String> FRONTEND_SKILLS = Set.of("html", "css", "javascript", "typescript", "react", "angular");

    public EligibilityReport evaluate(ReadinessEvaluationRequest request) {
        Set<String> normalizedSkills = request.skills().stream()
                .map(skill -> skill.toLowerCase(Locale.ROOT).trim())
                .collect(Collectors.toSet());

        List<String> missingSkills = new ArrayList<>();
        if (!normalizedSkills.contains("java")) {
            missingSkills.add("Java");
        }
        if (!normalizedSkills.contains("sql")) {
            missingSkills.add("SQL");
        }
        if (normalizedSkills.stream().noneMatch(FRONTEND_SKILLS::contains)) {
            missingSkills.add("React or JavaScript frontend");
        }

        List<String> blockers = new ArrayList<>();
        if (request.cgpa() < MINIMUM_CGPA) {
            blockers.add("CGPA below " + MINIMUM_CGPA);
        }
        if (request.graduationYear() != TARGET_GRADUATION_YEAR) {
            blockers.add("Graduation year must be " + TARGET_GRADUATION_YEAR);
        }
        if (!request.systemReady()) {
            blockers.add("Assessment system setup pending");
        }

        int score = Math.max(0, 100 - missingSkills.size() * 18 - blockers.size() * 14);
        boolean ready = missingSkills.isEmpty() && blockers.isEmpty();
        String recommendation = ready
                ? "Ready for Java FSE assessment"
                : "Close missing skills and setup blockers before assessment";

        return new EligibilityReport(ready, missingSkills, blockers, score, recommendation);
    }
}

