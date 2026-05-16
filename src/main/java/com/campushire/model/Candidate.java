package com.campushire.model;

import java.util.List;

public record Candidate(
        int id,
        String name,
        String email,
        String college,
        String branch,
        double cgpa,
        int graduationYear,
        List<String> skills,
        boolean systemReady,
        AssessmentStatus status
) {
    public Candidate {
        if (id <= 0) {
            throw new IllegalArgumentException("Candidate id must be positive");
        }
        name = requireText(name, "Name");
        email = requireText(email, "Email");
        college = requireText(college, "College");
        branch = requireText(branch, "Branch");
        if (cgpa < 0 || cgpa > 10) {
            throw new IllegalArgumentException("CGPA must be between 0 and 10");
        }
        if (graduationYear < 2020 || graduationYear > 2035) {
            throw new IllegalArgumentException("Graduation year looks invalid");
        }
        skills = List.copyOf(skills == null ? List.of() : skills);
        status = status == null ? AssessmentStatus.REGISTERED : status;
    }

    public Candidate withStatus(AssessmentStatus nextStatus) {
        return new Candidate(id, name, email, college, branch, cgpa, graduationYear, skills, systemReady, nextStatus);
    }

    private static String requireText(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " is required");
        }
        return value.trim();
    }
}

