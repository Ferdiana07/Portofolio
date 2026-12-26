import { ArrowUpRight, Mail } from "lucide-react";
import { GithubIcon, InstagramIcon } from "./Icons";
import { profile } from "@/data/portfolio";
import HeroPortrait from "./HeroPortrait";
import EyeTunnel from "./EyeTunnel";
import ContactCopy from "./ContactCopy";

export default function Contact() {
  return (
    <section id="contact" className="folio postscript" aria-labelledby="post-heading" tabIndex={-1}>
      <div className="dream-hero contact-hero">
        <HeroPortrait />
        <EyeTunnel />
        <div className="portrait-hero-content">
          <h2 className="portrait-hero-name" id="post-heading">Mari <span>ngobrol.</span></h2>
          <p className="portrait-hero-bio">
            Punya ide aplikasi, tawaran magang, atau ajakan kolaborasi? Ceritakan rencanamu lewat email atau LinkedIn.
          </p>
          <ContactCopy email={profile.email} />
          <div className="portrait-hero-actions">
            <a className="portrait-hero-primary" href={`mailto:${profile.email}`}>Kirim email <Mail size={16} aria-hidden="true" /></a>
            <a className="chapter-secondary" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <div className="portrait-hero-socials">
              <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub Caesar"><GithubIcon size={18} /></a>
              <a href={profile.instagram} target="_blank" rel="noreferrer" aria-label="Instagram Caesar"><InstagramIcon size={18} /></a>
            </div>
          </div>
          <ContactCopy />
        </div>
      </div>
      <div className="contact-run" aria-hidden="true" />
    </section>
  );
}
