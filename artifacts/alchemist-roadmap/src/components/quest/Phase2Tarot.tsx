import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useListGuests } from "@workspace/api-client-react";
import { useAlchemist } from "../../context/AlchemistContext";
import { Button } from "../ui/button";
import { Loader2 } from "lucide-react";

export function Phase2Tarot() {
  const { setPhase, setSelectedGuestIds, persona } = useAlchemist();
  const { data, isLoading } = useListGuests({ persona: persona ?? undefined });
  const [flippedIds, setFlippedIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] gap-6">
        <Loader2 className="w-12 h-12 animate-spin text-primary opacity-50" />
        <p className="text-primary/50 uppercase tracking-widest text-xs font-serif animate-pulse">
          Summoning the council...
        </p>
      </div>
    );
  }

  const guests = data?.guests?.slice(0, 5) || [];

  const handleCardClick = (id: string) => {
    if (!flippedIds.has(id)) {
      setFlippedIds(prev => new Set(prev).add(id));
      return;
    }
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else {
        if (next.size < 3) next.add(id);
      }
      return next;
    });
  };

  const handleContinue = () => {
    setSelectedGuestIds(Array.from(selectedIds));
    setPhase(3);
  };

  return (
    <div className="flex-1 flex flex-col items-center w-full pt-8 pb-32">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-5xl font-serif text-primary text-center mb-4 drop-shadow-[0_0_20px_rgba(212,175,55,0.4)] text-shimmer"
      >
        Drawing the Tarot
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-foreground/70 text-center max-w-2xl mb-4 font-serif text-xl italic px-4"
      >
        "The universe has assembled these guides for your journey. Reveal their wisdom and select up to three to accompany you."
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        className="flex items-center gap-3 mb-12 px-5 py-2 border border-primary/20 rounded-full bg-card/30 backdrop-blur-sm"
      >
        <span className="text-xs uppercase tracking-widest text-primary/60">
          Click a card to reveal &mdash; click again to select
        </span>
        <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${selectedIds.size >= 2 ? 'border-primary/50 text-primary bg-primary/10' : 'border-border text-foreground/40'}`}>
          {selectedIds.size} / 3
        </span>
      </motion.div>

      <div className="flex flex-wrap justify-center gap-8 max-w-6xl px-4">
        {guests.map((guest, i) => {
          const isFlipped = flippedIds.has(guest.id);
          const isSelected = selectedIds.has(guest.id);

          return (
            <motion.div
              key={guest.id}
              data-testid={`card-guest-${guest.id}`}
              initial={{ opacity: 0, y: 50, rotateY: 180 }}
              animate={{
                opacity: 1,
                y: isSelected ? -20 : 0,
                rotateY: isFlipped ? 0 : 180,
              }}
              transition={{
                delay: isFlipped ? 0 : i * 0.15,
                duration: 0.8,
                type: "spring",
              }}
              onClick={() => handleCardClick(guest.id)}
              className="relative w-64 h-[28rem] cursor-pointer group perspective-1000"
            >
              <div className={`w-full h-full preserve-3d transition-transform duration-[1.2s] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isFlipped ? "" : "rotate-y-180"}`}>
                {/* Back of card */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-sm border border-primary/20 bg-card/80 backdrop-blur-sm flex items-center justify-center overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.5)] transition-shadow duration-700 group-hover:shadow-[0_0_50px_rgba(212,175,55,0.15),0_0_30px_rgba(0,0,0,0.5)]">
                  <div className="w-[90%] h-[92%] border border-primary/10 rounded-sm flex flex-col items-center justify-center p-4 gap-4">
                    <div className="w-20 h-20 rounded-full border border-primary/30 flex items-center justify-center relative">
                      <div className="absolute inset-0 animate-[spin_10s_linear_infinite] rounded-full border border-dashed border-primary/30" />
                      <div className="w-14 h-14 rounded-full border border-primary/50 flex items-center justify-center bg-background/50">
                        <div className="w-6 h-6 rounded-full bg-primary/30" />
                      </div>
                    </div>
                    <div className="text-primary/30 text-xs uppercase tracking-[0.3em] text-center">
                      Tap to reveal
                    </div>
                  </div>
                </div>

                {/* Front of card */}
                <div className={`absolute inset-0 backface-hidden rounded-sm border flex flex-col p-6 overflow-hidden transition-all duration-500
                  ${isSelected
                    ? "bg-card border-primary shadow-[0_0_40px_rgba(212,175,55,0.3),inset_0_0_20px_rgba(212,175,55,0.05)]"
                    : "bg-card/90 border-border shadow-2xl hover:border-primary/40 hover:shadow-[0_0_30px_rgba(212,175,55,0.1)]"
                  }
                `}>
                  <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
                  {isSelected && (
                    <div className="absolute inset-0 rounded-sm pointer-events-none" style={{ animation: "gold-glow-pulse 2s ease-in-out infinite" }} />
                  )}

                  {guest.imageUrl ? (
                    <div className={`w-24 h-24 mx-auto rounded-full overflow-hidden border-2 transition-all duration-500 mb-4 z-10 ${isSelected ? "border-primary shadow-[0_0_20px_rgba(212,175,55,0.4)]" : "border-primary/30"}`}>
                      <img
                        src={guest.imageUrl}
                        alt={guest.name}
                        className="w-full h-full object-cover grayscale opacity-80 mix-blend-luminosity hover:grayscale-0 hover:opacity-100 transition-all duration-700"
                      />
                    </div>
                  ) : (
                    <div className={`w-24 h-24 mx-auto rounded-full border-2 mb-4 z-10 flex items-center justify-center bg-background ${isSelected ? "border-primary shadow-[0_0_20px_rgba(212,175,55,0.4)]" : "border-primary/30"}`}>
                      <span className="text-3xl font-serif text-primary/50">{guest.name.charAt(0)}</span>
                    </div>
                  )}

                  <h3 className="text-xl font-serif text-primary text-center mb-0.5 z-10 leading-tight">{guest.name}</h3>
                  {(guest as { title?: string }).title && (
                    <p className="text-[10px] text-center text-primary/60 uppercase tracking-[0.18em] mb-0.5 z-10">{(guest as { title?: string }).title}</p>
                  )}
                  {(guest as { company?: string }).company && (
                    <p className="text-[10px] text-center text-foreground/40 uppercase tracking-[0.15em] mb-4 z-10">{(guest as { company?: string }).company}</p>
                  )}

                  <div className="flex-1 flex flex-col justify-center relative z-10">
                    <div className="gold-divider mb-4" />
                    <p className="text-sm text-foreground/80 text-center font-serif leading-relaxed line-clamp-4 italic">
                      "{guest.fatefulInsight}"
                    </p>
                    <div className="gold-divider mt-4" />
                  </div>

                  <div className="mt-4 flex justify-between items-center text-xs z-10">
                    <span className="text-accent/80 tracking-wider uppercase text-[10px] px-2 py-1 rounded-full border border-accent/20 bg-accent/5">{guest.specialty}</span>
                    {isSelected && (
                      <span className="text-primary tracking-widest uppercase text-[10px] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                        Selected
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedIds.size >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="mt-20"
          >
            <Button
              data-testid="button-complete-phase-2"
              size="lg"
              className="text-lg px-12 py-8 bg-primary/10 hover:bg-primary/20 border border-primary/50 text-primary font-serif tracking-widest uppercase rounded-sm transition-all duration-700"
              style={{ animation: "gold-glow-pulse 3s ease-in-out infinite" }}
              onClick={handleContinue}
            >
              Proceed to Discovery
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
