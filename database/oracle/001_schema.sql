CREATE TABLE candidates (
    id NUMBER PRIMARY KEY,
    name VARCHAR2(120) NOT NULL,
    email VARCHAR2(160) NOT NULL UNIQUE,
    college VARCHAR2(160) NOT NULL,
    branch VARCHAR2(40) NOT NULL,
    cgpa NUMBER(3, 1) NOT NULL,
    graduation_year NUMBER(4) NOT NULL,
    system_ready NUMBER(1) DEFAULT 0 NOT NULL,
    status VARCHAR2(40) DEFAULT 'REGISTERED' NOT NULL,
    registered_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL
);

CREATE TABLE candidate_skills (
    candidate_id NUMBER NOT NULL,
    skill VARCHAR2(60) NOT NULL,
    CONSTRAINT fk_candidate_skills_candidate
        FOREIGN KEY (candidate_id) REFERENCES candidates(id)
        ON DELETE CASCADE
);

CREATE SEQUENCE candidate_seq START WITH 1 INCREMENT BY 1 NOCACHE;

CREATE OR REPLACE TRIGGER trg_candidates_bi
BEFORE INSERT ON candidates
FOR EACH ROW
WHEN (NEW.id IS NULL)
BEGIN
    :NEW.id := candidate_seq.NEXTVAL;
END;
/

CREATE INDEX idx_candidates_status ON candidates(status);
CREATE INDEX idx_candidates_grad_year ON candidates(graduation_year);
CREATE INDEX idx_candidate_skills_skill ON candidate_skills(skill);

