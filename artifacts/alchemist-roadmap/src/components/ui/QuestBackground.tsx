import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  phase: number;
  speed: number;
  drift: number;
  driftSpeed: number;
}

interface QuestBackgroundProps {
  phase?: number;
}

const PHASE_COLORS: Record<number, { primary: string; accent: string; secondary: string }> = {
  1: { primary: "rgba(212,175,55,0.12)", accent: "rgba(120,80,200,0.08)", secondary: "rgba(212,175,55,0.06)" },
  2: { primary: "rgba(212,175,55,0.10)", accent: "rgba(80,50,160,0.12)", secondary: "rgba(200,160,60,0.07)" },
  3: { primary: "rgba(80,220,240,0.08)", accent: "rgba(160,100,220,0.08)", secondary: "rgba(212,175,55,0.08)" },
  4: { primary: "rgba(212,175,55,0.14)", accent: "rgba(80,200,220,0.06)", secondary: "rgba(200,100,50,0.06)" },
  5: { primary: "rgba(212,175,55,0.10)", accent: "rgba(200,80,80,0.07)", secondary: "rgba(80,180,220,0.06)" },
  6: { primary: "rgba(212,175,55,0.12)", accent: "rgba(100,200,160,0.07)", secondary: "rgba(180,130,50,0.06)" },
};

export function QuestBackground({ phase = 1 }: QuestBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const rafRef = useRef<number>(0);
  const colors = PHASE_COLORS[phase] ?? PHASE_COLORS[1];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const COUNT = 120;
    starsRef.current = Array.from({ length: COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.5 + 0.3,
      opacity: Math.random() * 0.6 + 0.1,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.005,
      drift: Math.random() * Math.PI * 2,
      driftSpeed: (Math.random() - 0.5) * 0.003,
    }));

    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.016;

      for (const star of starsRef.current) {
        star.phase += star.speed;
        star.drift += star.driftSpeed;
        const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(star.phase));
        const alpha = star.opacity * twinkle;
        const px = star.x + Math.sin(star.drift) * 0.8;
        const py = star.y + Math.cos(star.drift * 0.7) * 0.8;
        ctx.beginPath();
        ctx.arc(px, py, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,175,55,${alpha})`;
        ctx.fill();
        if (star.size > 1.2) {
          ctx.beginPath();
          ctx.arc(px, py, star.size * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(212,175,55,${alpha * 0.15})`;
          ctx.fill();
        }
      }

      const nebula1X = canvas.width * 0.2 + Math.sin(t * 0.08) * 40;
      const nebula1Y = canvas.height * 0.3 + Math.cos(t * 0.06) * 30;
      const g1 = ctx.createRadialGradient(nebula1X, nebula1Y, 0, nebula1X, nebula1Y, canvas.width * 0.35);
      g1.addColorStop(0, colors.accent);
      g1.addColorStop(1, "transparent");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const nebula2X = canvas.width * 0.78 + Math.cos(t * 0.07) * 35;
      const nebula2Y = canvas.height * 0.7 + Math.sin(t * 0.09) * 25;
      const g2 = ctx.createRadialGradient(nebula2X, nebula2Y, 0, nebula2X, nebula2Y, canvas.width * 0.30);
      g2.addColorStop(0, colors.primary);
      g2.addColorStop(1, "transparent");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const nebula3X = canvas.width * 0.5 + Math.sin(t * 0.05) * 20;
      const nebula3Y = canvas.height * 0.5 + Math.cos(t * 0.04) * 20;
      const g3 = ctx.createRadialGradient(nebula3X, nebula3Y, 0, nebula3X, nebula3Y, canvas.width * 0.20);
      g3.addColorStop(0, colors.secondary);
      g3.addColorStop(1, "transparent");
      ctx.fillStyle = g3;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [phase, colors.primary, colors.accent, colors.secondary]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ opacity: 0.9 }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 0%, rgba(212,175,55,0.06) 0%, transparent 70%),
            radial-gradient(ellipse 60% 80% at 100% 100%, rgba(120,80,200,0.05) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 0% 50%, rgba(80,180,220,0.04) 0%, transparent 60%)
          `,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-40 pointer-events-none"
        style={{ background: "linear-gradient(to top, rgba(10,14,23,0.8) 0%, transparent 100%)" }}
      />
      <div
        className="absolute inset-x-0 top-0 h-24 pointer-events-none"
        style={{ background: "linear-gradient(to bottom, rgba(10,14,23,0.5) 0%, transparent 100%)" }}
      />
    </div>
  );
}
