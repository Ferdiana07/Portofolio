import type { CSSProperties } from "react";
import { FaAws } from "react-icons/fa6";
import {
  SiCss, SiDocker, SiFigma, SiGit, SiGithub, SiHtml5, SiJavascript, SiMongodb,
  SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiReact, SiTailwindcss, SiTypescript,
} from "react-icons/si";

// Independent desktop and phone anchors leave space for the face and the copy.
const technologies = [
  { name: "AWS", Icon: FaAws, x: 10, y: 21, mx: 13, my: 16, size: 52, ink: "#f5bd78" },
  { name: "Docker", Icon: SiDocker, x: 31, y: 26, mx: 86, my: 67, size: 48, ink: "#99d2f6" },
  { name: "Python", Icon: SiPython, x: 82, y: 33, mx: 87, my: 19, size: 39, ink: "#ffdb90" },
  { name: "HTML", Icon: SiHtml5, x: 94, y: 47, mx: 10, my: 53, size: 34, ink: "#f99e70" },
  { name: "CSS", Icon: SiCss, x: 43, y: 64, mx: 89, my: 48, size: 31, ink: "#c8b9ff" },
  { name: "React", Icon: SiReact, x: 19, y: 25, mx: 12, my: 70, size: 38, ink: "#a6e5ef" },
  { name: "Git", Icon: SiGit, x: 5, y: 32, mx: 86, my: 33, size: 26, ink: "#ef9475" },
  { name: "Node.js", Icon: SiNodedotjs, x: 85, y: 70, mx: 10, my: 35, size: 40, ink: "#b0d7ab" },
  { name: "TypeScript", Icon: SiTypescript, x: 90, y: 20, size: 26, ink: "#a3ccec" },
  { name: "GitHub", Icon: SiGithub, x: 36, y: 16, size: 31, ink: "#f4debf" },
  { name: "Tailwind CSS", Icon: SiTailwindcss, x: 72, y: 78, size: 37, ink: "#93dae6" },
  { name: "PostgreSQL", Icon: SiPostgresql, x: 94, y: 79, size: 34, ink: "#b2cbe1" },
  { name: "MongoDB", Icon: SiMongodb, x: 94, y: 60, size: 32, ink: "#a9d2aa" },
  { name: "Figma", Icon: SiFigma, x: 44, y: 78, size: 25, ink: "#f4c5aa" },
  { name: "Next.js", Icon: SiNextdotjs, x: 78, y: 18, size: 25, ink: "#f3d9b3" },
  { name: "JavaScript", Icon: SiJavascript, x: 23, y: 16, size: 24, ink: "#e9cd7c" },
];

export default function TechConstellation() {
  return (
    <div className="tech-constellation" aria-hidden="true">
      {technologies.map(({ name, Icon, x, y, mx, my, size, ink }, index) => (
        <span key={name} className={`scene-ornament tech-mote tech-drift-${index % 3} ambient-loop`}
          data-tech={name}
          data-compact={mx !== undefined}
          style={{
            "--tech-x": `${x}%`, "--tech-y": `${y}%`,
            "--tech-mobile-x": `${mx ?? x}%`, "--tech-mobile-y": `${my ?? y}%`,
            "--tech-size": `${size}px`, "--tech-ink": ink,
            "--tech-tilt": `${index % 2 ? 6 : -7}deg`,
            "--tech-duration": `${8 + index % 6 * 1.4}s`,
            "--tech-delay": `${-index * 2.7}s`,
          } as CSSProperties}>
          <Icon focusable="false" />
        </span>
      ))}
    </div>
  );
}
