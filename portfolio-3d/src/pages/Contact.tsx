import { FormEvent, useState } from "react";
import { Mail, Phone, Send } from "lucide-react";
import { profile } from "../data/portfolio";
import ContactCharacterCanvas, { CharacterMode } from "../scenes/ContactCharacterCanvas";

export default function Contact() {
  const [mode, setMode] = useState<CharacterMode>("idle");
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMode("run");
    setSent(false);
    window.setTimeout(() => {
      setMode("success");
      setSent(true);
      setForm({ name: "", email: "", message: "" });
    }, 900);
    window.setTimeout(() => setMode("idle"), 3200);
  };

  return (
    <section className="page-shell contact-page">
      <div className="page-hero contact-heading">
        <p>Radio Tower</p>
        <h1>
          Send a <span>signal</span>
        </h1>
        <strong>
          The guide reacts while you type: walking when focused, running when the transmission is sent.
        </strong>
      </div>

      <div className="contact-grid">
        <form className="contact-form" onSubmit={handleSubmit}>
          {sent && <div className="form-alert">Transmission queued. Use the direct links below for fastest contact.</div>}

          <label>
            Name
            <input
              required
              value={form.name}
              onFocus={() => setMode("walk")}
              onBlur={() => setMode("idle")}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Your name"
            />
          </label>

          <label>
            Email
            <input
              required
              type="email"
              value={form.email}
              onFocus={() => setMode("walk")}
              onBlur={() => setMode("idle")}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@example.com"
            />
          </label>

          <label>
            Message
            <textarea
              required
              rows={5}
              value={form.message}
              onFocus={() => setMode("walk")}
              onBlur={() => setMode("idle")}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
              placeholder="Tell me about your project, internship, or collaboration."
            />
          </label>

          <button type="submit">
            Send message
            <Send size={18} />
          </button>

          <div className="direct-links">
            <a href={`mailto:${profile.email}`}>
              <Mail size={16} />
              Email
            </a>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>
              <Phone size={16} />
              Phone
            </a>
          </div>
        </form>

        <div className="contact-character">
          <ContactCharacterCanvas mode={mode} />
        </div>
      </div>
    </section>
  );
}
