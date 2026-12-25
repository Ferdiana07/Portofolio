"use client";

import { useState } from "react";
import { BookOpen, GraduationCap } from "lucide-react";
import TechLogoList from "./TechLogoList";
import { profile, skillCategories } from "@/data/portfolio";
import "./profile.css";

const topics = ["Pendidikan", "Teknologi", "Di luar kode"];

export default function About() {
  const [topic, setTopic] = useState(0);
  return (
    <section id="about" className="profile-canvas" aria-labelledby="profile-title">
      <div className="profile-intro">
        <h2 id="profile-title">Belajar, bikin,<br />ulangi.</h2>
        <p>Teori di kelas jadi lebih masuk akal setelah saya coba langsung. Begitulah saya belajar cybersecurity, cloud, dan AI.</p>
      </div>
      <div className="profile-study">
        <div className="profile-switch" role="group" aria-label="Bagian profil">
          {topics.map((name, i) => (
            <button key={name} aria-pressed={i === topic} onClick={() => setTopic(i)}>{name}</button>
          ))}
        </div>
        <div className="profile-page" aria-live="polite">
          {topic === 0 && (
            <>
              <article>
                <GraduationCap aria-hidden="true" />
                <div>
                  <h3>{profile.university}</h3>
                  <p>{profile.faculty}{profile.gpa !== "N/A" && ` · IPK ${profile.gpa}`}</p>
                  <small>Agustus 2024 – sekarang</small>
                </div>
              </article>
              <article>
                <BookOpen aria-hidden="true" />
                <div>
                  <h3>SMA N 3 Kota Tegal</h3>
                  <p>Ilmu Pengetahuan Alam (IPA)</p>
                  <small>Juli 2021 – Mei 2024</small>
                </div>
              </article>
            </>
          )}
          {topic === 1 && skillCategories.map(group => (
            <div className="profile-tools" key={group.category}>
              <h3>{group.category}</h3>
              <TechLogoList technologies={group.skills} label={group.category} />
            </div>
          ))}
          {topic === 2 && (
            <ul>
              <li>Saya terbiasa bekerja bareng tim lintas divisi.</li>
              <li>Saya suka berdiskusi dan berbagi hal yang baru saya pelajari.</li>
              <li>Saya mencari solusi dan mengawal pekerjaan sampai selesai.</li>
              <li>Saya senang mencoba teknologi baru.</li>
              <li>Di kampus, saya juga aktif di UKM Bulutangkis.</li>
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
