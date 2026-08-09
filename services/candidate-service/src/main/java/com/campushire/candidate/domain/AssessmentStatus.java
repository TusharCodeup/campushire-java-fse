package com.campushire.candidate.domain;

public enum AssessmentStatus {
    REGISTERED("Registered"),
    NEEDS_SETUP("Needs Setup"),
    ASSESSMENT_READY("Assessment Ready"),
    SHORTLISTED("Shortlisted"),
    REJECTED("Rejected");

    private final String label;

    AssessmentStatus(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}

