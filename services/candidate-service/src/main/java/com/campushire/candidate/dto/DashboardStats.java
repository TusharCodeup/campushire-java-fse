package com.campushire.candidate.dto;

import java.util.Map;

public record DashboardStats(
        long totalCandidates,
        long javaTrackReady,
        long setupPending,
        double averageCgpa,
        Map<String, Long> statusCounts
) {
}

