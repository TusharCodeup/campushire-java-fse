package com.campushire.candidate.dto;

import java.util.List;

public record ReadinessEvaluationRequest(
        String name,
        double cgpa,
        int graduationYear,
        List<String> skills,
        boolean systemReady
) {
}

