package com.campushire.repository;

import com.campushire.model.AssessmentStatus;
import com.campushire.model.Candidate;
import com.campushire.model.CandidateDraft;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public final class CandidateRepository {
    private final Map<Integer, Candidate> candidates = new LinkedHashMap<>();
    private int nextId = 1;

    public synchronized Candidate create(CandidateDraft draft, AssessmentStatus status) {
        Candidate candidate = new Candidate(
                nextId++,
                draft.name(),
                draft.email(),
                draft.college(),
                draft.branch(),
                draft.cgpa(),
                draft.graduationYear(),
                draft.skills(),
                draft.systemReady(),
                status
        );
        candidates.put(candidate.id(), candidate);
        return candidate;
    }

    public synchronized Candidate update(Candidate candidate) {
        if (!candidates.containsKey(candidate.id())) {
            throw new IllegalArgumentException("Candidate not found: " + candidate.id());
        }
        candidates.put(candidate.id(), candidate);
        return candidate;
    }

    public synchronized Optional<Candidate> findById(int id) {
        return Optional.ofNullable(candidates.get(id));
    }

    public synchronized List<Candidate> findAll() {
        return new ArrayList<>(candidates.values());
    }

    public synchronized boolean delete(int id) {
        return candidates.remove(id) != null;
    }
}

