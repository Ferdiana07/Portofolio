"use client";

import { useState } from "react";
import { BrainCircuit, Cloud, ShieldCheck } from "lucide-react";

const topics = [
  {
    name: "Cloud",
    Icon: Cloud,
    story: "Aku pakai Vercel buat merilis SINAUWU. Di UlasJujur, aku juga belajar pakai Docker supaya layanan analisisnya lebih gampang dijalankan di komputer lain.",
  },
  {
    name: "AI",
    Icon: BrainCircuit,
    story: "Pernah lihat ulasan bintang lima yang isinya malah komplain? Di UlasJujur, aku melatih ulang IndoBERT pakai ulasan berbahasa Indonesia buat mengenali kasus kayak gitu.",
  },
  {
    name: "Cyber",
    Icon: ShieldCheck,
    story: "Aku lagi belajar soal hak akses. Waktu bikin SEAPEDIA, aku harus memilah data pesanan mana yang boleh dilihat pembeli, penjual, kurir, dan admin.",
  },
];

function PaintedSky() {
  return (
    <div className="hello-sky" aria-hidden="true">
      <svg className="hello-orbits" viewBox="0 0 1440 850" preserveAspectRatio="none" fill="none" stroke="currentColor">
        <ellipse cx="720" cy="433" rx="680" ry="361" transform="rotate(-12 720 433)" />
        <ellipse cx="720" cy="433" rx="694" ry="375" transform="rotate(-12 720 433)" strokeDasharray="1 9" strokeWidth="2" />
        <path d="M-20 222Q80 736 718 785T1455 344M-12 215Q90 728 718 777T1450 340" />
      </svg>
      <svg className="hello-sun" viewBox="-90 -90 180 180" fill="none" stroke="currentColor">
        <circle r="35" strokeWidth="1.6" />
        <circle r="30" strokeDasharray="1 3" />
        <circle r="51" opacity=".5" strokeDasharray="1 6" />
        <g>
          {Array.from({ length: 48 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 7.5})`}
              d={i % 6 === 0 ? "M-2 39L0 82 2 39Z" : i % 2 ? "M0 40V55" : "M0 39Q-4 46 0 53T0 69"} />
          ))}
        </g>
        <path d="M-23 0Q0-24 23 0Q0 22-23 0Z" strokeWidth="2" />
        <circle r="7.5" fill="currentColor" />
      </svg>
      <svg className="hello-moon" viewBox="-70 -70 140 140" fill="none" stroke="currentColor">
        <circle r="60" strokeDasharray="1 5" />
        <circle r="53" opacity=".55" />
        <path d="M9-41A42 42 0 1 0 39 21A38 38 0 0 1 9-41Z" fill="currentColor" fillOpacity=".2" strokeWidth="2" />
        <path d="M-7-36Q-48-3-8 35M-16-29Q-49 0-13 31" />
        <path d="M23-31Q23-12 40-12Q23-12 23 7Q22-12 6-12Q22-12 23-31Z" fill="currentColor" />
      </svg>
      {Array.from({ length: 36 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37 + 3) % 100}%`, top: `${(i * i * 7 + 23 * i + 17) % 97}%`,
          animationDelay: `-${i % 9}s` }} />
      ))}
    </div>
  );
}

export default function HelloScene() {
  const [selected, setSelected] = useState(0);
  return (
    <section id="hello" className="hello-scene" aria-labelledby="hello-title">
      <PaintedSky />
      <div className="hello-heading">
        <h2 className="hello-title" id="hello-title" aria-label="Hi, aku Caesar.">
          {["Hi,", "aku", "Caesar."].map(word => (
            <span aria-hidden="true" className="hello-word" key={word}>
              {[...word].map((letter, i) => <span className="hello-letter" key={i}>{letter}</span>)}
            </span>
          ))}
        </h2>
        <svg className="hello-stroke" viewBox="0 0 920 32" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id="hello-brush">
              <path d="M1 21C134 3 266 5 438 11S735 25 918 2C795 26 600 24 431 18S145 11 7 28Q0 29 1 21Z" />
              <path d="M12 31Q143 12 271 15Q147 14 12 31M498 22Q666 30 804 18Q675 32 498 22M64 11Q173 1 275 5Q179 3 64 11" />
            </clipPath>
          </defs>
          <path className="hello-ink" clipPath="url(#hello-brush)" pathLength="1"
            d="M0 25C138 6 272 8 434 14S744 25 920 3" />
        </svg>
        <div className="hello-stars" aria-hidden="true"><i /><i /><i /><i /></div>
      </div>
      <div className="hello-details">
        <p>Aku Caesar, asal Tegal. Sekarang aku kuliah Informatika di Universitas Diponegoro. Kalau lagi belajar hal baru, aku paling suka langsung nyoba bikin sesuatu.</p>
        <p>SINAUWU, misalnya. Awalnya aku pengin bisa latihan soal dari PDF kuliah. Akhirnya aku bikin aplikasi yang bisa nyusun kuis, kartu belajar, dan rangkuman dari materi itu.</p>
        <fieldset className="hello-topics">
          <legend className="sr-only">Pilih bidang yang ingin kamu baca</legend>
          {topics.map(({ name, Icon }, index) => (
            <label key={name}>
              <input type="radio" className="sr-only" name="hello-topic" value={name}
                checked={selected === index} onChange={() => setSelected(index)} />
              <Icon size={18} aria-hidden="true" />{name}
            </label>
          ))}
        </fieldset>
        <div className="hello-story" aria-live="polite" aria-atomic="true">
          <p key={selected}>{topics[selected].story}</p>
        </div>
      </div>
    </section>
  );
}
