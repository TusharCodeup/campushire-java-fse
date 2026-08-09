import { Github, Linkedin, RadioTower } from "lucide-react";
import { NavLink } from "react-router-dom";
import { profile } from "../data/portfolio";

const navItems = [
  { to: "/", label: "World" },
  { to: "/about", label: "Case File" },
  { to: "/projects", label: "Missions" },
  { to: "/contact", label: "Signal" }
];

export default function NavBar() {
  return (
    <header className="navbar">
      <NavLink to="/" className="brand-lockup" aria-label="Go to portfolio world">
        <span className="brand-sigil">TK</span>
        <span>
          <strong>Tushar</strong>
          <small>Rift World Portfolio</small>
        </span>
      </NavLink>

      <nav className="nav-pill" aria-label="Main navigation">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? "active" : "")}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-actions" aria-label="External links">
        <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
          <Github size={18} />
        </a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
          <Linkedin size={18} />
        </a>
        <NavLink to="/contact" aria-label="Contact">
          <RadioTower size={18} />
        </NavLink>
      </div>
    </header>
  );
}
