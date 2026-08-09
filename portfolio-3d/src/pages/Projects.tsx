import { ExternalLink } from "lucide-react";
import CTA from "../components/CTA";
import { projects } from "../data/portfolio";

export default function Projects() {
  return (
    <section className="page-shell projects-page">
      <div className="page-hero">
        <p>Mission Board</p>
        <h1>
          Projects from the <span>Arcade Lab</span>
        </h1>
        <strong>
          These are the builds in my current questline: machine learning, full-stack systems, analytics, and useful
          automation.
        </strong>
      </div>

      <div className="mission-grid">
        {projects.map((project, index) => (
          <article className="mission-card" key={project.name}>
            <div className="mission-index">{String(index + 1).padStart(2, "0")}</div>
            <p className="card-kicker">{project.type}</p>
            <h2>{project.name}</h2>
            <span>{project.date}</span>
            <p>{project.description}</p>
            <div className="tech-row">
              {project.tech.map((tech) => (
                <small key={tech}>{tech}</small>
              ))}
            </div>
            <a href="https://github.com/TusharCodeup" target="_blank" rel="noreferrer">
              Source / updates
              <ExternalLink size={16} />
            </a>
          </article>
        ))}
      </div>

      <CTA title="Want one of these missions turned into a bigger product?" />
    </section>
  );
}
