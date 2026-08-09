package com.campushire.candidate.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "candidates")
public class CandidateEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(nullable = false, length = 160)
    private String college;

    @Column(nullable = false, length = 40)
    private String branch;

    @Column(nullable = false)
    private double cgpa;

    @Column(nullable = false)
    private int graduationYear;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "candidate_skills", joinColumns = @JoinColumn(name = "candidate_id"))
    @Column(name = "skill", nullable = false, length = 60)
    private Set<String> skills = new LinkedHashSet<>();

    @Column(nullable = false)
    private boolean systemReady;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private AssessmentStatus status = AssessmentStatus.REGISTERED;

    @Column(nullable = false)
    private LocalDateTime registeredAt = LocalDateTime.now();

    protected CandidateEntity() {
    }

    public CandidateEntity(String name, String email, String college, String branch, double cgpa,
                           int graduationYear, Set<String> skills, boolean systemReady) {
        this.name = name;
        this.email = email;
        this.college = college;
        this.branch = branch;
        this.cgpa = cgpa;
        this.graduationYear = graduationYear;
        this.skills = new LinkedHashSet<>(skills);
        this.systemReady = systemReady;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getCollege() {
        return college;
    }

    public String getBranch() {
        return branch;
    }

    public double getCgpa() {
        return cgpa;
    }

    public int getGraduationYear() {
        return graduationYear;
    }

    public Set<String> getSkills() {
        return skills;
    }

    public boolean isSystemReady() {
        return systemReady;
    }

    public AssessmentStatus getStatus() {
        return status;
    }

    public void setStatus(AssessmentStatus status) {
        this.status = status;
    }

    public LocalDateTime getRegisteredAt() {
        return registeredAt;
    }
}

