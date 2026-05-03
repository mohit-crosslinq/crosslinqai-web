"use client";

import Link from "next/link";
import { Home, Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { PitchDeckProvider } from "@/components/pitchdeck/pitch-deck-context";
import { usePitchDeck } from "@/components/pitchdeck/pitch-deck-context";
import { ControlPanel } from "@/components/pitchdeck/control-panel";
import { GridOverview } from "@/components/pitchdeck/grid-overview";
import { SlideWrapper } from "@/components/pitchdeck/slide-wrapper";
import Slide01 from "@/components/pitchdeck/slides/slide-01";
import Slide02 from "@/components/pitchdeck/slides/slide-02";
import Slide03 from "@/components/pitchdeck/slides/slide-03";
import Slide04 from "@/components/pitchdeck/slides/slide-04";
import PlaceholderSlide from "@/components/pitchdeck/slides/placeholder-slide";

import Slide05 from "@/components/pitchdeck/slides/slide-05";
import Slide06 from "@/components/pitchdeck/slides/slide-06";
import Slide07 from "@/components/pitchdeck/slides/slide-07";
import Slide08 from "@/components/pitchdeck/slides/slide-08";
import Slide09 from "@/components/pitchdeck/slides/slide-09";
import Slide10 from "@/components/pitchdeck/slides/slide-10";
import Slide11 from "@/components/pitchdeck/slides/slide-11";
import Slide12 from "@/components/pitchdeck/slides/slide-12";
import Slide13 from "@/components/pitchdeck/slides/slide-13";
function Slide14() { return <PlaceholderSlide title="Closing Thought" />; }

const slides = [
  { id: "slide-01", title: "Crosslinq: Economic Control Plane for Enterprises", component: Slide01 },
  { id: "slide-02", title: "AI execution is continuous. Enterprises are not built to govern it.", component: Slide02 },
  { id: "slide-03", title: "AI systems don't execute requests. They run continuously.", component: Slide03 },
  { id: "slide-04", title: "The mathematics of stateless execution: Context compounds with depth.", component: Slide04 },
  { id: "slide-05", title: "Organizations generate memory. AI systems don't use it.", component: Slide05 },
  { id: "slide-06", title: "What's missing is not another tool — but a new system layer", component: Slide06 },
  { id: "slide-07", title: "The shift is already happening. The control layer is not.", component: Slide07 },
  { id: "slide-08", title: "Introducing Crosslinq — the control plane for AI execution", component: Slide08 },
  { id: "slide-09", title: "Developers bring us in. The enterprise standardizes on us.", component: Slide09 },
  { id: "slide-10", title: "The control plane is not a feature — it's a position in the stack", component: Slide10 },
  { id: "slide-11", title: "AI is an execution economy, not a seat-based SaaS market.", component: Slide11 },
  { id: "slide-12", title: "From $0 → $100M+: Driven by Execution, Not Seats", component: Slide12 },
  { id: "slide-13", title: "This category is defined by where you sit — and what you understand", component: Slide13 },
  { id: "slide-14", title: "Closing Thought", component: Slide14 },
];

export default function PitchDeckPage() {
  return (
    <PitchDeckProvider slides={slides}>
      <div className="h-[100dvh]">
        <PitchDeckHeader />
        <PitchDeckContent />
      </div>
    </PitchDeckProvider>
  );
}

function PitchDeckHeader() {
  const { theme, toggle } = useTheme();
  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 sm:px-6">
      <Link
        href="/"
        className="flex items-center gap-2 text-sm text-[color:var(--muted)] transition hover:text-[color:var(--foreground)]"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
      <button
        type="button"
        onClick={toggle}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-[color:var(--panel)] text-[color:var(--muted)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--foreground)]"
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </div>
  );
}

function PitchDeckContent() {
  const { slides, currentIndex } = usePitchDeck();
  const CurrentSlide = slides[currentIndex].component;

  return (
    <>
      <SlideWrapper>
        <CurrentSlide />
      </SlideWrapper>
      <GridOverview />
      <ControlPanel />
    </>
  );
}
