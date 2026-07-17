import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { StatsBar } from "@/components/StatsBar";
import { GameGrid } from "@/components/GameGrid";
import { HowItWorks } from "@/components/HowItWorks";
import { DrandPanel } from "@/components/DrandPanel";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <Hero />
      <StatsBar />
      <GameGrid />
      <HowItWorks />
      <DrandPanel />
      <Footer />
    </main>
  );
}
