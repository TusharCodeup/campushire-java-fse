package com.campushire.candidate.dto;

import com.campushire.candidate.domain.CandidateEntity;

import java.time.LocalDateTime;
import java.util.List;

public record CandidateResponse(
        Long id,
        String name,
        String email,
        String college,
        String branch,
        double cgpa,
        int graduationYear,
        List<String> skills,
        boolean systemReady,
        String status,
        String statusLabel,
        LocalDateTime registeredAt,
        EligibilityReport eligibility
) {
    public static CandidateResponse from(CandidateEntity candidate, EligibilityReport eligibility) {
        return new CandidateResponse(
                candidate.getId(),
                candidate.getName(),
                candidate.getEmail(),
                candidate.getCollege(),
                candidate.getBranch(),
                candidate.getCgpa(),
                candidate.getGraduationYear(),
                List.copyOf(candidate.getSkills()),
                candidate.isSystemReady(),
                candidate.getStatus().name(),
                candidate.getStatus().label(),
                candidate.getRegisteredAt(),
                eligibility
        );
    }
}

