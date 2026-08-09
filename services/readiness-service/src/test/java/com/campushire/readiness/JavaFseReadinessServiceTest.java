package com.campushire.readiness;

import com.campushire.readiness.dto.CandidateReadinessRequest;
import com.campushire.readiness.service.JavaFseReadinessService;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class JavaFseReadinessServiceTest {
    private final JavaFseReadinessService readinessService = new JavaFseReadinessService();

    @Test
    void shouldEvaluateJavaFullStackReadiness() {
        var report = readinessService.evaluate(new CandidateReadinessRequest(
                "Nisha Iyer",
                8.1,
                2027,
                List.of("Java", "SQL", "React", "Spring Boot"),
                true
        ));

        assertThat(report.javaTrackReady()).isTrue();
        assertThat(report.missingSkills()).isEmpty();
        assertThat(report.blockers()).isEmpty();
    }
}

