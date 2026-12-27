import type { Metadata } from "next";
import { Bodoni_Moda, Manrope, Geist_Mono } from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Intro from "@/components/Intro";
import { focusAreas, profile } from "@/data/portfolio";
import "./globals.css";
import "./immersive.css";
import "./chapter-craft.css";
import "./canvas-study.css";
import "./scene-details.css";
import "./atmosphere-studies.css";
import "./cursor-ink.css";
import "./portrait-hero.css";
import "./hello-scene.css";
import "./mobile-menu.css";

const geist = Manrope({
  variable: "--font-geist",
  subsets: ["latin"],
});
const display = Bodoni_Moda({ variable: "--font-display", subsets: ["latin"] });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.role}`,
  description:
    "Kenalan dengan Caesar Ferdiana Suwandi, mahasiswa Informatika UNDIP yang mendalami cybersecurity, cloud, dan AI.",
  keywords: [profile.name, "developer", "portfolio", "Informatika UNDIP", ...focusAreas],
  authors: [{ name: "Caesar Ferdiana Suwandi" }],
  openGraph: {
    title: `${profile.name} | ${profile.role}`,
    description: "Cybersecurity, cloud, dan AI. Lihat projek dan perjalanan belajar Caesar.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${geist.variable} ${geistMono.variable} ${display.variable}`}>
      <body>
        <Intro />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
