package com.campushire.candidate.client;

import com.campushire.candidate.domain.CandidateEntity;
import com.campushire.candidate.dto.EligibilityReport;
import com.campushire.candidate.dto.ReadinessEvaluationRequest;
import com.campushire.candidate.service.LocalReadinessEvaluator;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;

@Component
public class ReadinessClient {
    private final RestClient readinessRestClient;
    private final LocalReadinessEvaluator fallbackEvaluator;

    public ReadinessClient(RestClient readinessRestClient, LocalReadinessEvaluator fallbackEvaluator) {
        this.readinessRestClient = readinessRestClient;
        this.fallbackEvaluator = fallbackEvaluator;
    }

    public EligibilityReport evaluate(CandidateEntity candidate) {
        ReadinessEvaluationRequest request = new ReadinessEvaluationRequest(
                candidate.getName(),
                candidate.getCgpa(),
                candidate.getGraduationYear(),
                List.copyOf(candidate.getSkills()),
                candidate.isSystemReady()
        );

        try {
            EligibilityReport report = readinessRestClient.post()
                    .uri("/api/readiness/evaluate")
                    .body(request)
                    .retrieve()
                    .body(EligibilityReport.class);
            return report == null ? fallbackEvaluator.evaluate(request) : report;
        } catch (RestClientException exception) {
            return fallbackEvaluator.evaluate(request);
        }
    }
}

