import CTA from "../components/CTA";
import { certifications, profile, skills } from "../data/portfolio";

export default function About() {
  return (
    <section className="page-shell case-page">
      <div className="page-hero">
        <p>Case File 011</p>
        <h1>
          Hello, I am <span>{profile.name}</span>
        </h1>
        <strong>{profile.tagline}</strong>
      </div>

      <div className="case-grid">
        <article className="case-card wide">
          <p className="card-kicker">Origin</p>
          <h2>Data scientist in training. Product builder by instinct.</h2>
          <p>
            I have a strong foundation in machine learning, data analysis, statistical thinking, data
            visualization, Python, and SQL. I like building end-to-end systems where models, APIs, and interfaces
            all work together.
          </p>
          <dl>
            <div>
              <dt>College</dt>
              <dd>{profile.college}</dd>
            </div>
            <div>
              <dt>CGPA</dt>
              <dd>{profile.cgpa}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>ML, computer vision, APIs, full-stack AI tools</dd>
            </div>
          </dl>
        </article>

        <article className="case-card">
          <p className="card-kicker">Abilities</p>
          <div className="skill-cloud">
            {skills.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        </article>

        <article className="case-card">
          <p className="card-kicker">Certifications</p>
          <ul className="case-list">
            {certifications.map((certification) => (
              <li key={certification}>{certification}</li>
            ))}
          </ul>
        </article>
      </div>

      <CTA />
    </section>
  );
}
