package com.campushire.candidate;

import com.campushire.candidate.dto.ReadinessEvaluationRequest;
import com.campushire.candidate.service.LocalReadinessEvaluator;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class LocalReadinessEvaluatorTest {
    private final LocalReadinessEvaluator evaluator = new LocalReadinessEvaluator();

    @Test
    void shouldMarkCompleteJavaFseProfileAsReady() {
        var report = evaluator.evaluate(new ReadinessEvaluationRequest(
                "Aditi Kumar",
                8.4,
                2027,
                List.of("Java", "SQL", "React"),
                true
        ));

        assertThat(report.javaTrackReady()).isTrue();
        assertThat(report.readinessScore()).isEqualTo(100);
    }

    @Test
    void shouldReportMissingSkillsAndSetupBlockers() {
        var report = evaluator.evaluate(new ReadinessEvaluationRequest(
                "Karan Shah",
                6.1,
                2027,
                List.of("Java"),
                false
        ));

        assertThat(report.javaTrackReady()).isFalse();
        assertThat(report.missingSkills()).contains("SQL", "React or JavaScript frontend");
        assertThat(report.blockers()).contains("CGPA below 6.5", "Assessment system setup pending");
    }
}

