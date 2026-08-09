package com.campushire;

import com.campushire.model.AssessmentStatus;
import com.campushire.model.Candidate;
import com.campushire.model.CandidateDraft;
import com.campushire.repository.CandidateRepository;
import com.campushire.service.CandidateService;
import com.campushire.service.EligibilityService;

import java.util.List;

public final class CandidateServiceTest {
    private CandidateServiceTest() {
    }

    public static void main(String[] args) {
        CandidateService service = new CandidateService(new CandidateRepository(), new EligibilityService());

        Candidate ready = service.register(new CandidateDraft(
                "Aditi Kumar",
                "aditi@example.com",
                "Metro Institute",
                "CSE",
                8.5,
                2027,
                List.of("Java", "SQL", "React"),
                true
        ));
        assert ready.status() == AssessmentStatus.ASSESSMENT_READY : "Ready candidate should be assessment ready";
        assert service.eligibilityService().evaluate(ready).javaTrackReady() : "Eligibility should pass";

        Candidate pending = service.register(new CandidateDraft(
                "Karan Shah",
                "karan@example.com",
                "Metro Institute",
                "IT",
                6.2,
                2027,
                List.of("Java"),
                false
        ));
        assert pending.status() == AssessmentStatus.NEEDS_SETUP : "Incomplete profile should need setup";
        assert !service.eligibilityService().evaluate(pending).missingSkills().isEmpty() : "Missing skills should be reported";

        Candidate shortlisted = service.updateStatus(ready.id(), AssessmentStatus.SHORTLISTED);
        assert shortlisted.status() == AssessmentStatus.SHORTLISTED : "Status update should persist";

        assert service.search("react", null).size() == 1 : "Skill search should find React candidate";
        assert service.dashboard().totalCandidates() == 2 : "Dashboard should count candidates";
        assert service.delete(pending.id()) : "Delete should return true for existing candidate";
        assert service.dashboard().totalCandidates() == 1 : "Dashboard should update after delete";
    }
}

