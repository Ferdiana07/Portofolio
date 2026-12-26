import { ArrowUpRight } from "lucide-react";
import { GithubIcon, InstagramIcon, LinkedinIcon } from "./Icons";
import { StudioLight } from "./FolioArt";
import { profile } from "@/data/portfolio";

export default function Contact() {
  return (
    <section id="contact" className="folio postscript" aria-labelledby="post-heading" tabIndex={-1}>
      <div className="letter-sheet">
        <StudioLight ivy />
        <div className="letter-head">
          <div className="ink-signature" aria-hidden="true">
            <svg viewBox="0 0 340 110" fill="none">
              <path pathLength="1" d="M103 33C123 -30 11 42 15 83C18 116 98 54 106 42C94 37 71 84 103 51Q96 82 128 48C138 36 115 42 112 60Q113 80 160 30Q130 33 144 51Q156 71 130 63Q142 74 181 39Q176 32 162 54Q155 72 183 44Q169 81 211 37Q193 63 202 54Q226 31 231 39Q218 55 270 28" />
              <path pathLength="1" d="M63 97Q155 61 325 55Q195 67 160 92" />
            </svg>
            <span className="post-quill" />
          </div>
          <div className="impression" aria-hidden="true">
            <div className="wax"><span>CFS</span></div>
          </div>
        </div>
        <h2 id="post-heading">Ngobrol, yuk.</h2>
        <p>Punya ide projek, peluang magang, atau sekadar ingin kenalan?</p>
        <a className="post-address" href={`mailto:${profile.email}`}>{profile.email} <ArrowUpRight aria-hidden="true" /></a>
        <div className="post-social">
          <a href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon />LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noreferrer"><GithubIcon />GitHub</a>
          <a href={profile.instagram} target="_blank" rel="noreferrer"><InstagramIcon />Instagram</a>
        </div>
        <small>{profile.name} · {profile.location}</small>
      </div>
      <div className="letter-run" aria-hidden="true" />
    </section>
  );
}
