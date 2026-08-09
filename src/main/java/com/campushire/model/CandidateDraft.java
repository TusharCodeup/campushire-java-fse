package com.campushire.model;

import java.util.List;

public record CandidateDraft(
        String name,
        String email,
        String college,
        String branch,
        double cgpa,
        int graduationYear,
        List<String> skills,
        boolean systemReady
) {
    public CandidateDraft {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Name is required");
        }
        if (email == null || email.isBlank() || !email.contains("@")) {
            throw new IllegalArgumentException("A valid email is required");
        }
        if (college == null || college.isBlank()) {
            throw new IllegalArgumentException("College is required");
        }
        if (branch == null || branch.isBlank()) {
            throw new IllegalArgumentException("Branch is required");
        }
        if (cgpa < 0 || cgpa > 10) {
            throw new IllegalArgumentException("CGPA must be between 0 and 10");
        }
        if (graduationYear < 2020 || graduationYear > 2035) {
            throw new IllegalArgumentException("Graduation year looks invalid");
        }
        skills = List.copyOf(skills == null ? List.of() : skills);
    }
}

