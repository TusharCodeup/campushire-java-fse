package com.campushire.candidate.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {
    @Bean
    RestClient readinessRestClient(RestClient.Builder builder, ReadinessServiceProperties properties) {
        return builder.baseUrl(properties.serviceUrl()).build();
    }
}

