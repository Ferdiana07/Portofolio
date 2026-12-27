import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { focusAreas, profile } from "@/data/portfolio";
import { GithubIcon, LinkedinIcon } from "./Icons";
import HeroPortrait from "./HeroPortrait";

const interests = focusAreas.join(" · ");

export default function Hero() {
  return (
    <section id="top" className="dream-hero" aria-label="Kenalan dengan Caesar">
      <HeroPortrait />
      <div className="portrait-hero-content">
        <h1 className="portrait-hero-name" aria-label={profile.name}>
          <span className="portrait-first">{Array.from(profile.shortName, (letter, index) => (
            <span key={index} style={{ "--letter": index } as CSSProperties}>{letter}</span>
          ))}</span>{" "}
          <span className="portrait-signature">
            Ferdiana Suwandi
            <svg aria-hidden="true" viewBox="0 0 420 24" fill="none">
              <path pathLength="1" d="M2 19C95 5 290 2 347 6S236 15 266 11Q334 6 418 10" />
            </svg>
          </span>
        </h1>
        <p className="portrait-hero-interests" style={{ "--type-count": interests.length } as CSSProperties}>
          <span className="sr-only">{interests}</span>
          <span className="portrait-type" aria-hidden="true">{interests}</span>
        </p>
        <div className="portrait-hero-actions">
          <a href="#projects" className="portrait-hero-primary">Lihat projek <ArrowDown size={17} aria-hidden="true" /></a>
          <a className="chapter-secondary" href={profile.resume} target="_blank" rel="noreferrer">Buka CV <ArrowUpRight size={16} aria-hidden="true" /></a>
          <div className="portrait-hero-socials">
            <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub Caesar"><GithubIcon size={18} /></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn Caesar"><LinkedinIcon size={18} /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
