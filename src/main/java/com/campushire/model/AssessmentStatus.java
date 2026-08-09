package com.campushire.model;

import java.util.Arrays;

public enum AssessmentStatus {
    REGISTERED("Registered"),
    NEEDS_SETUP("Needs Setup"),
    ELIGIBLE("Eligible"),
    ASSESSMENT_READY("Assessment Ready"),
    SHORTLISTED("Shortlisted");

    private final String label;

    AssessmentStatus(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public static AssessmentStatus from(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Status is required");
        }

        String normalized = value.trim().replace(' ', '_').replace('-', '_').toUpperCase();
        return Arrays.stream(values())
                .filter(status -> status.name().equals(normalized)
                        || status.label.replace(' ', '_').toUpperCase().equals(normalized))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unsupported status: " + value));
    }
}

