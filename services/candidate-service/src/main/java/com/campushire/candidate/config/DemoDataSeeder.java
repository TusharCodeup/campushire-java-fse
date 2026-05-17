package com.campushire.candidate.config;

import com.campushire.candidate.domain.AssessmentStatus;
import com.campushire.candidate.domain.CandidateEntity;
import com.campushire.candidate.repository.CandidateRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.LinkedHashSet;
import java.util.List;

@Configuration
public class DemoDataSeeder {
    @Bean
    CommandLineRunner seedCandidates(CandidateRepository repository) {
        return args -> {
            if (repository.count() > 0) {
                return;
            }

            CandidateEntity ananya = new CandidateEntity(
                    "Ananya Rao",
                    "ananya.rao@example.com",
                    "Starlight Institute of Technology",
                    "CSE",
                    8.7,
                    2027,
                    new LinkedHashSet<>(List.of("Java", "SQL", "React", "Git")),
                    true
            );
            ananya.setStatus(AssessmentStatus.ASSESSMENT_READY);

            CandidateEntity rahul = new CandidateEntity(
                    "Rahul Mehta",
                    "rahul.mehta@example.com",
                    "National Engineering College",
                    "IT",
                    7.4,
                    2027,
                    new LinkedHashSet<>(List.of("Java", "HTML", "CSS")),
                    false
            );
            rahul.setStatus(AssessmentStatus.NEEDS_SETUP);

            CandidateEntity nisha = new CandidateEntity(
                    "Nisha Iyer",
                    "nisha.iyer@example.com",
                    "City College of Engineering",
                    "ECE",
                    8.1,
                    2027,
                    new LinkedHashSet<>(List.of("Java", "SQL", "JavaScript", "Spring Boot")),
                    true
            );
            nisha.setStatus(AssessmentStatus.SHORTLISTED);

            repository.saveAll(List.of(ananya, rahul, nisha));
        };
    }
}

