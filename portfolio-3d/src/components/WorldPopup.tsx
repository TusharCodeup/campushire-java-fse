import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { stages } from "../data/portfolio";

type WorldPopupProps = {
  stage: number;
};

export default function WorldPopup({ stage }: WorldPopupProps) {
  const info = stages.find((item) => item.id === stage) ?? stages[0];

  return (
    <aside className="world-popup" aria-live="polite">
      <p>{info.label}</p>
      <h1>{info.title}</h1>
      <span>{info.text}</span>
      <Link to={info.link}>
        {info.cta}
        <ArrowRight size={17} />
      </Link>
    </aside>
  );
}
