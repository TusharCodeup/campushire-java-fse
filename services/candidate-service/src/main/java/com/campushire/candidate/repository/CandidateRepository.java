package com.campushire.candidate.repository;

import com.campushire.candidate.domain.AssessmentStatus;
import com.campushire.candidate.domain.CandidateEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CandidateRepository extends JpaRepository<CandidateEntity, Long> {
    boolean existsByEmailIgnoreCase(String email);

    @Query("""
            select distinct candidate
            from CandidateEntity candidate
            left join candidate.skills skill
            where (:status is null or candidate.status = :status)
              and (
                :query = ''
                or lower(candidate.name) like lower(concat('%', :query, '%'))
                or lower(candidate.email) like lower(concat('%', :query, '%'))
                or lower(candidate.college) like lower(concat('%', :query, '%'))
                or lower(candidate.branch) like lower(concat('%', :query, '%'))
                or lower(skill) like lower(concat('%', :query, '%'))
              )
            order by candidate.id asc
            """)
    List<CandidateEntity> search(@Param("query") String query, @Param("status") AssessmentStatus status);
}

