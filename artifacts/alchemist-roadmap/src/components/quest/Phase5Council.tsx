import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAlchemist } from "../../context/AlchemistContext";
import { useCritiqueStrategy } from "@workspace/api-client-react";
import { Button } from "../ui/button";

function SpeakingDots() {
  return (
    <span className="inline-flex items-center gap-1 ml-2">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-current opacity-60"
          style={{ animation: `blink 1.2s ${i * 0.25}s infinite` }}
        />
      ))}
    </span>
  );
}

function CouncilMemberCard({ member, index }: { member: { name: string; angle: string; critique: string; recommendation: string; severity: string }; index: number }) {
  const [isSpeaking, setIsSpeaking] = useState(true);
  const [textVisible, setTextVisible] = useState(false);

  useEffect(() => {
    const speakingTimer = setTimeout(() => {
      setIsSpeaking(false);
      setTextVisible(true);
    }, 1800);
    return () => clearTimeout(speakingTimer);
  }, []);

  const getSeverityColor = (severity: string): string => {
    if (severity === 'praise') return 'text-primary border-primary/50 bg-primary/5 shadow-[0_0_15px_rgba(212,175,55,0.15)]';
    if (severity === 'suggestion') return 'text-accent border-accent/50 bg-accent/5 shadow-[0_0_15px_rgba(155,109,255,0.15)]';
    return 'text-destructive border-destructive/50 bg-destructive/5 shadow-[0_0_15px_rgba(255,77,77,0.15)]';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, type: "spring" }}
      className={`p-6 border rounded-sm flex flex-col md:flex-row gap-6 relative overflow-hidden backdrop-blur-sm ${getSeverityColor(member.severity)}`}
    >
      <div className="flex flex-col items-center gap-2 shrink-0">
        <div className="w-16 h-16 rounded-full border border-current flex items-center justify-center bg-background/50 relative">
          <span className="text-2xl font-serif opacity-70">{member.name.charAt(0)}</span>
          {isSpeaking && (
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-current/30 flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            </span>
          )}
        </div>
        {isSpeaking && (
          <div className="flex flex-col items-center gap-1">
            <SpeakingDots />
          </div>
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-4 mb-2">
          <h3 className="text-xl font-serif text-foreground">{member.name}</h3>
          <span className="text-[10px] uppercase tracking-widest opacity-70 border border-current px-2 py-0.5 rounded-sm">
            {member.angle}
          </span>
          {isSpeaking && <span className="text-xs italic opacity-50 font-serif">Speaking...</span>}
        </div>

        <AnimatePresence>
          {textVisible && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-foreground/80 italic font-serif mb-4 text-lg">"{member.critique}"</p>
              <div className="bg-background/40 p-4 rounded-sm border border-current/20">
                <span className="text-xs uppercase tracking-wider block mb-1 opacity-70">Recommendation</span>
                <p className="text-sm font-sans">{member.recommendation}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isSpeaking && (
          <div className="h-16 flex items-center">
            <div className="w-full h-2 bg-current/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.8, ease: "linear" }}
                className="h-full bg-current/40 rounded-full"
              />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function Phase5Council() {
  const { persona, roadmap, setPhase, setWisdomScore } = useAlchemist();
  const critiqueStrategy = useCritiqueStrategy();
  const [visibleCount, setVisibleCount] = useState(0);
  const [isRevealing, setIsRevealing] = useState(false);

  useEffect(() => {
    if (roadmap && persona && !critiqueStrategy.data && !critiqueStrategy.isPending) {
      critiqueStrategy.mutate({ data: { roadmap, persona } });
    }
  }, []);

  useEffect(() => {
    if (!critiqueStrategy.data?.council) return;
    setIsRevealing(true);
    const reveal = () => {
      setVisibleCount(prev => {
        const next = prev + 1;
        if (next < (critiqueStrategy.data?.council.length || 0)) {
          setTimeout(reveal, 3500);
        }
        return next;
      });
    };
    setTimeout(reveal, 500);
  }, [critiqueStrategy.data]);

  const handleContinue = () => {
    setWisdomScore(prev => prev + 50);
    setPhase(6);
  };

  if (!critiqueStrategy.data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative w-24 h-24 flex items-center justify-center mb-8">
          <div className="absolute inset-0 border-2 border-primary/20 rounded-full animate-[spin_5s_linear_infinite]" />
          <div className="absolute inset-3 border-2 border-primary/40 rounded-full animate-[spin_3s_linear_infinite_reverse]" />
          <div className="w-4 h-4 rounded-full bg-primary/60" />
        </div>
        <h2 className="text-2xl font-serif text-primary tracking-widest uppercase mb-4 animate-pulse">Summoning the Council</h2>
        <p className="text-foreground/60 italic font-serif">"The elders gather to inspect your design..."</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full pt-8 pb-32">
      <h1 className="text-5xl font-serif text-primary text-center mb-6 drop-shadow-[0_0_10px_rgba(212,175,55,0.3)]">Trial of the Council</h1>
      <p className="text-foreground/70 text-center max-w-2xl mx-auto mb-16 font-serif text-xl italic px-4">
        "No strategy survives contact with reality without scrutiny. Hear the judgment of the Council."
      </p>

      <div className="space-y-8 mb-20">
        <AnimatePresence>
          {critiqueStrategy.data.council.slice(0, visibleCount).map((member, i) => (
            <CouncilMemberCard key={i} member={member} index={i} />
          ))}
        </AnimatePresence>

        {isRevealing && visibleCount < critiqueStrategy.data.council.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center gap-3 py-8 text-foreground/40 italic font-serif"
          >
            <span>Awaiting the next elder</span>
            <SpeakingDots />
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {visibleCount >= critiqueStrategy.data.council.length && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 2 }}
            className="flex flex-col items-center"
          >
            <div className="text-primary/60 font-serif mb-8 flex items-center gap-2">
              <span>Wisdom Awarded</span>
              <span className="text-2xl text-primary drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]">+50</span>
            </div>
            <Button
              data-testid="button-complete-phase-5"
              size="lg"
              onClick={handleContinue}
              className="text-lg px-12 py-8 bg-primary/10 hover:bg-primary/20 border border-primary/50 text-primary font-serif tracking-widest uppercase shadow-[0_0_20px_rgba(212,175,55,0.1)] hover:shadow-[0_0_30px_rgba(212,175,55,0.3)] rounded-sm transition-all duration-700"
            >
              Enter the Refinement Chamber
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
