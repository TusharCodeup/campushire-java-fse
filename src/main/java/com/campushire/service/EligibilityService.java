package com.campushire.service;

import com.campushire.model.Candidate;
import com.campushire.model.EligibilityReport;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

public final class EligibilityService {
    private static final double MINIMUM_CGPA = 6.5;
    private static final int TARGET_GRADUATION_YEAR = 2027;
    private static final Set<String> FRONTEND_SKILLS = Set.of("html", "css", "javascript", "typescript", "react", "angular");

    public EligibilityReport evaluate(Candidate candidate) {
        List<String> normalizedSkills = candidate.skills().stream()
                .map(skill -> skill.toLowerCase(Locale.ROOT).trim())
                .collect(Collectors.toList());

        List<String> missingSkills = new ArrayList<>();
        if (!normalizedSkills.contains("java")) {
            missingSkills.add("Java");
        }
        if (!normalizedSkills.contains("sql")) {
            missingSkills.add("SQL");
        }
        boolean hasFrontendSkill = normalizedSkills.stream().anyMatch(FRONTEND_SKILLS::contains);
        if (!hasFrontendSkill) {
            missingSkills.add("HTML/CSS/JavaScript or React");
        }

        List<String> blockers = new ArrayList<>();
        if (candidate.cgpa() < MINIMUM_CGPA) {
            blockers.add("CGPA below " + MINIMUM_CGPA);
        }
        if (candidate.graduationYear() != TARGET_GRADUATION_YEAR) {
            blockers.add("Graduation year must be " + TARGET_GRADUATION_YEAR);
        }
        if (!candidate.systemReady()) {
            blockers.add("Assessment system setup pending");
        }

        boolean ready = missingSkills.isEmpty() && blockers.isEmpty();
        String recommendation = ready
                ? "Ready for Java FSE assessment"
                : "Complete the missing Java FSE prerequisites before assessment";

        return new EligibilityReport(ready, missingSkills, blockers, recommendation);
    }
}

