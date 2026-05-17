package com.campushire.candidate.dto;

import java.util.List;

public record EligibilityReport(
        boolean javaTrackReady,
        List<String> missingSkills,
        List<String> blockers,
        int readinessScore,
        String recommendation
) {
    public EligibilityReport {
        missingSkills = List.copyOf(missingSkills == null ? List.of() : missingSkills);
        blockers = List.copyOf(blockers == null ? List.of() : blockers);
    }
}

