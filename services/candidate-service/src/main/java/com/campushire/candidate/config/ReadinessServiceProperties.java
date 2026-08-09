package com.campushire.candidate.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "readiness")
public record ReadinessServiceProperties(String serviceUrl) {
    public ReadinessServiceProperties {
        if (serviceUrl == null || serviceUrl.isBlank()) {
            serviceUrl = "http://localhost:8081";
        }
    }
}

