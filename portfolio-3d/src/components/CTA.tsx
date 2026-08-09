import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

type CTAProps = {
  title?: string;
  to?: string;
  label?: string;
};

export default function CTA({
  title = "Have a project in mind? Let us build something strange and intelligent.",
  to = "/contact",
  label = "Send signal"
}: CTAProps) {
  return (
    <section className="cta-panel">
      <h2>{title}</h2>
      <Link to={to}>
        {label}
        <ArrowRight size={18} />
      </Link>
    </section>
  );
}
