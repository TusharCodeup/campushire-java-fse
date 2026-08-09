package com.campushire.readiness.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record CandidateReadinessRequest(
        @NotBlank String name,
        @DecimalMin("0.0") @DecimalMax("10.0") double cgpa,
        @Min(2020) @Max(2035) int graduationYear,
        @NotEmpty List<@NotBlank String> skills,
        boolean systemReady
) {
}

