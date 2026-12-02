import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Architecture } from "@/components/Architecture";
import { Problem } from "@/components/Problem";
import { Principles } from "@/components/Principles";
import { Security } from "@/components/Security";
import { Demo } from "@/components/Demo";
import { Research } from "@/components/Research";
import { FinalCTA } from "@/components/FinalCTA";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div id="top">
      <Nav />
      <main id="main">
        <Hero />
        <Architecture />
        <Problem />
        <Principles />
        <Security />
        <Demo />
        <Research />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
