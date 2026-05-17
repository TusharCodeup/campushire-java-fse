package com.campushire.candidate.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record CandidateCreateRequest(
        @NotBlank String name,
        @Email @NotBlank String email,
        @NotBlank String college,
        @NotBlank String branch,
        @DecimalMin("0.0") @DecimalMax("10.0") double cgpa,
        @Min(2020) @Max(2035) int graduationYear,
        @NotEmpty List<@NotBlank String> skills,
        boolean systemReady
) {
}

