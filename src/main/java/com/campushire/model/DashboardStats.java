package com.campushire.model;

import java.util.Map;

public record DashboardStats(
        int totalCandidates,
        int javaTrackReady,
        int setupPending,
        double averageCgpa,
        Map<AssessmentStatus, Integer> statusCounts
) {
}

