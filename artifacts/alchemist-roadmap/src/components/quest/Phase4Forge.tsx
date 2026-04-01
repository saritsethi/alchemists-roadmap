import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import mermaid from "mermaid";
import { useAlchemist } from "../../context/AlchemistContext";
import { useGenerateStrategy, type RoadmapSection } from "@workspace/api-client-react";
import { Button } from "../ui/button";
import { RoadmapPDFButton } from "../ui/RoadmapPDF";
import { ExternalLink, ChevronDown, ChevronUp } from "lucide-react";

mermaid.initialize({
  startOnLoad: false,
  theme: "dark",
  themeVariables: {
    primaryColor: "transparent",
    primaryTextColor: "hsl(41 43% 85%)",
    primaryBorderColor: "hsl(46 65% 52%)",
    lineColor: "hsl(46 65% 52% / 0.5)",
    secondaryColor: "hsl(222 40% 11%)",
    tertiaryColor: "hsl(222 40% 6%)",
  }
});

function WisdomCounter({ target }: { target: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setCount(current);
      if (current >= target) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, [target]);

  return (
    <div className="flex flex-col items-center">
      <span className="text-xs uppercase tracking-[0.3em] text-primary/60 mb-2">Wisdom Score</span>
      <div className="text-6xl font-serif text-primary drop-shadow-[0_0_20px_rgba(212,175,55,0.5)]">
        {count}
      </div>
    </div>
  );
}

function PanZoomDiagram({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const lastTouchRef = useRef<{ dist: number; x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  const clampScale = (s: number) => Math.min(3, Math.max(0.4, s));

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setTransform(prev => ({
      ...prev,
      scale: clampScale(prev.scale - e.deltaY * 0.001)
    }));
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    isDraggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDraggingRef.current || !lastPointerRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
  }, []);

  const handlePointerUp = useCallback(() => {
    isDraggingRef.current = false;
    lastPointerRef.current = null;
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      lastTouchRef.current = { dist, x: cx, y: cy };
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchRef.current) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / lastTouchRef.current.dist;
      const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const panX = cx - lastTouchRef.current.x;
      const panY = cy - lastTouchRef.current.y;
      lastTouchRef.current = { dist, x: cx, y: cy };
      setTransform(prev => ({
        scale: clampScale(prev.scale * ratio),
        x: prev.x + panX,
        y: prev.y + panY
      }));
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    lastTouchRef.current = null;
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden cursor-grab active:cursor-grabbing select-none"
      style={{ touchAction: "none" }}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transformOrigin: "top center",
          transition: isDraggingRef.current ? "none" : "transform 0.1s ease",
        }}
      >
        {children}
      </div>
      <div className="flex items-center justify-end gap-2 mt-2 text-[10px] text-primary/30 uppercase tracking-wider">
        <span>Pinch or scroll to zoom · Drag to pan</span>
        <button
          onClick={() => setTransform({ scale: 1, x: 0, y: 0 })}
          className="border border-primary/20 px-2 py-0.5 rounded-sm hover:border-primary/50 transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

function SectionCard({ section, index }: { section: RoadmapSection; index: number }) {
  const [refsOpen, setRefsOpen] = useState(false);
  const hasRefs = (section.references?.length ?? 0) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-card/80 border border-primary/10 rounded-sm p-6 flex flex-col relative overflow-hidden group hover:border-primary/40 transition-colors duration-500"
    >
      <div className={`absolute top-0 right-0 w-16 h-16 blur-[30px] rounded-full opacity-20 group-hover:opacity-40 transition-opacity duration-500
        ${section.bucket === 'automation' ? 'bg-cyan-500' : section.bucket === 'literacy' ? 'bg-violet-500' : 'bg-rose-500'}
      `} />
      <div className="flex justify-between items-start mb-4">
        <span className="text-xs font-serif uppercase tracking-widest text-primary/60">{section.phase}</span>
        <span className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded-sm border
          ${section.priority === 'high' ? 'border-destructive/50 text-destructive' :
            section.priority === 'medium' ? 'border-primary/50 text-primary' :
            'border-foreground/30 text-foreground/70'}
        `}>{section.priority}</span>
      </div>
      <h3 className="text-xl font-serif text-foreground mb-1 leading-tight">{section.title}</h3>
      {section.influencedBy && (
        <p className="text-[11px] italic text-primary/50 mb-4">
          Advised by {section.influencedBy.name}
          {section.influencedBy.company ? ` · ${section.influencedBy.company}` : ""}
        </p>
      )}
      {!section.influencedBy && <div className="mb-4" />}
      <ul className="space-y-3 mb-6 flex-1">
        {section.actions.map((action, j) => (
          <li key={j} className="text-sm text-foreground/70 flex items-start gap-2">
            <span className="w-1 h-1 rounded-full bg-primary/60 mt-2 shrink-0" />
            {action}
          </li>
        ))}
      </ul>
      <div className="text-xs font-serif text-primary/80 pt-4 border-t border-primary/10 flex justify-between">
        <span>{section.bucket}</span>
        <span>{section.timeframe}</span>
      </div>
      {hasRefs && (
        <div className="mt-3">
          <button
            onClick={() => setRefsOpen(o => !o)}
            className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-primary/40 hover:text-primary/70 transition-colors"
          >
            {refsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            Sources ({section.references?.length})
          </button>
          {refsOpen && (
            <div className="mt-2 space-y-1.5">
              {section.references?.map((ref, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-primary/30 mt-0.5 shrink-0">·</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] text-foreground/60 leading-snug">{ref.title}</div>
                    <div className="text-[10px] text-primary/30 uppercase tracking-wide">{ref.source}</div>
                  </div>
                  {ref.url && ref.url !== "#" && (
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-primary/30 hover:text-primary/60 transition-colors mt-0.5"
                    >
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export function Phase4Forge() {
  const { persona, bucketAnswers, selectedGuestIds, setPhase, setRoadmap, roadmap, wisdomScore, setWisdomScore } = useAlchemist();
  const generateStrategy = useGenerateStrategy();
  const mermaidRef = useRef<HTMLDivElement>(null);
  const [wisdomTarget, setWisdomTarget] = useState(35);

  useEffect(() => {
    if (!roadmap && persona && bucketAnswers) {
      generateStrategy.mutate(
        { data: { persona, bucketAnswers, selectedGuestIds } },
        {
          onSuccess: (data) => {
            setRoadmap(data);
            setWisdomTarget(35);
            let start = 0;
            const interval = setInterval(() => {
              start += 1;
              setWisdomScore(start);
              if (start >= 35) clearInterval(interval);
            }, 30);
          }
        }
      );
    }
  }, []);

  useEffect(() => {
    if (roadmap?.mermaidDiagram && mermaidRef.current) {
      mermaid.render("roadmap-diagram", roadmap.mermaidDiagram).then((res) => {
        if (mermaidRef.current) {
          mermaidRef.current.innerHTML = res.svg;
          const svg = mermaidRef.current.querySelector("svg");
          if (svg) {
            svg.style.maxWidth = "none";
            svg.style.width = "100%";
            svg.style.height = "auto";
          }
        }
      }).catch(e => console.error("Mermaid error:", e));
    }
  }, [roadmap?.mermaidDiagram]);

  if (!roadmap) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative w-32 h-32 flex items-center justify-center mb-8">
          <div className="absolute inset-0 border-2 border-primary/20 rounded-full animate-[spin_4s_linear_infinite]" />
          <div className="absolute inset-2 border-2 border-primary/40 rounded-full animate-[spin_3s_linear_infinite_reverse]" />
          <div className="absolute inset-4 border-2 border-primary/60 rounded-full animate-[spin_2s_linear_infinite]" />
          <div className="w-4 h-4 rounded-full bg-primary/60" />
        </div>
        <h2 className="text-2xl font-serif text-primary tracking-widest uppercase mb-4 animate-pulse">Forging Your Path</h2>
        <p className="text-foreground/60 italic font-serif">"The elements are reacting..."</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full pt-8 pb-36">
      <h1 className="text-5xl font-serif text-primary text-center mb-6 drop-shadow-[0_0_10px_rgba(212,175,55,0.3)]">The Forge</h1>

      <p className="text-foreground/70 text-center max-w-2xl mx-auto mb-12 font-serif text-xl italic px-4">
        "{roadmap.wisdomInsight || 'Your path is laid bare. Proceed with purpose.'}"
      </p>

      <div className="flex justify-center mb-16">
        <WisdomCounter target={wisdomTarget} />
      </div>

      <div className="bg-card/50 border border-primary/20 rounded-sm p-8 mb-4 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden">
        <div className="flex items-center justify-between mb-4 text-xs text-primary/40 uppercase tracking-widest">
          <span>AI Strategy Roadmap</span>
        </div>
        <PanZoomDiagram>
          <div ref={mermaidRef} className="flex justify-center" />
        </PanZoomDiagram>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {roadmap.sections.map((section, i) => (
          <SectionCard key={section.id} section={section} index={i} />
        ))}
      </div>

      <div className="flex justify-center">
        <Button
          data-testid="button-complete-phase-4"
          size="lg"
          onClick={() => setPhase(5)}
          className="text-lg px-12 py-8 bg-primary/10 hover:bg-primary/20 border border-primary/50 text-primary font-serif tracking-widest uppercase shadow-[0_0_20px_rgba(212,175,55,0.1)] hover:shadow-[0_0_30px_rgba(212,175,55,0.3)] rounded-sm transition-all duration-700"
        >
          Summon the Council
        </Button>
      </div>

      <div className="fixed bottom-6 right-6 z-50">
        <RoadmapPDFButton roadmap={roadmap} wisdomScore={wisdomScore} />
      </div>
    </div>
  );
}
