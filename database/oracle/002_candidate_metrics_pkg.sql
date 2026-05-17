CREATE OR REPLACE PACKAGE candidate_metrics_pkg AS
    FUNCTION readiness_score(p_candidate_id IN NUMBER) RETURN NUMBER;

    PROCEDURE mark_shortlisted(
        p_candidate_id IN NUMBER,
        p_updated_count OUT NUMBER
    );

    PROCEDURE dashboard_summary(
        p_total OUT NUMBER,
        p_ready OUT NUMBER,
        p_setup_pending OUT NUMBER,
        p_average_cgpa OUT NUMBER
    );
END candidate_metrics_pkg;
/

CREATE OR REPLACE PACKAGE BODY candidate_metrics_pkg AS
    FUNCTION readiness_score(p_candidate_id IN NUMBER) RETURN NUMBER IS
        v_cgpa candidates.cgpa%TYPE;
        v_grad_year candidates.graduation_year%TYPE;
        v_system_ready candidates.system_ready%TYPE;
        v_java_count NUMBER := 0;
        v_sql_count NUMBER := 0;
        v_frontend_count NUMBER := 0;
        v_score NUMBER := 100;
    BEGIN
        SELECT cgpa, graduation_year, system_ready
        INTO v_cgpa, v_grad_year, v_system_ready
        FROM candidates
        WHERE id = p_candidate_id;

        SELECT COUNT(*) INTO v_java_count
        FROM candidate_skills
        WHERE candidate_id = p_candidate_id AND LOWER(skill) = 'java';

        SELECT COUNT(*) INTO v_sql_count
        FROM candidate_skills
        WHERE candidate_id = p_candidate_id AND LOWER(skill) = 'sql';

        SELECT COUNT(*) INTO v_frontend_count
        FROM candidate_skills
        WHERE candidate_id = p_candidate_id
          AND LOWER(skill) IN ('html', 'css', 'javascript', 'typescript', 'react', 'angular');

        IF v_java_count = 0 THEN
            v_score := v_score - 18;
        END IF;

        IF v_sql_count = 0 THEN
            v_score := v_score - 18;
        END IF;

        IF v_frontend_count = 0 THEN
            v_score := v_score - 18;
        END IF;

        IF v_cgpa < 6.5 THEN
            v_score := v_score - 14;
        END IF;

        IF v_grad_year <> 2027 THEN
            v_score := v_score - 14;
        END IF;

        IF v_system_ready = 0 THEN
            v_score := v_score - 14;
        END IF;

        RETURN GREATEST(v_score, 0);
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RETURN 0;
    END readiness_score;

    PROCEDURE mark_shortlisted(
        p_candidate_id IN NUMBER,
        p_updated_count OUT NUMBER
    ) IS
    BEGIN
        UPDATE candidates
        SET status = 'SHORTLISTED'
        WHERE id = p_candidate_id
          AND readiness_score(p_candidate_id) >= 85;

        p_updated_count := SQL%ROWCOUNT;
    END mark_shortlisted;

    PROCEDURE dashboard_summary(
        p_total OUT NUMBER,
        p_ready OUT NUMBER,
        p_setup_pending OUT NUMBER,
        p_average_cgpa OUT NUMBER
    ) IS
    BEGIN
        SELECT COUNT(*),
               SUM(CASE WHEN status IN ('ASSESSMENT_READY', 'SHORTLISTED') THEN 1 ELSE 0 END),
               SUM(CASE WHEN system_ready = 0 THEN 1 ELSE 0 END),
               ROUND(AVG(cgpa), 2)
        INTO p_total, p_ready, p_setup_pending, p_average_cgpa
        FROM candidates;
    END dashboard_summary;
END candidate_metrics_pkg;
/

