import { useAlchemist } from "../../context/AlchemistContext";
import { motion } from "framer-motion";

const phases = [
  "The Awakening",
  "Drawing the Tarot",
  "The Discovery",
  "The Forge",
  "Trial of Council",
  "Refinement Chamber"
];

export function ConstellationProgress() {
  const { currentPhase } = useAlchemist();
  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI'];

  return (
    <div className="w-full flex flex-col items-center gap-4 hidden md:flex">
      <div className="flex items-center justify-between w-full max-w-4xl relative">
        <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-primary/10 -z-10" />
        <motion.div 
          className="absolute top-1/2 left-0 h-[2px] bg-primary/50 -z-10 origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: (currentPhase - 1) / (phases.length - 1) }}
          transition={{ duration: 0.8 }}
        />
        
        {phases.map((name, i) => {
          const step = i + 1;
          const isActive = step === currentPhase;
          const isPast = step < currentPhase;
          
          return (
            <div key={step} className="flex flex-col items-center gap-2 relative">
              <motion.div
                initial={false}
                animate={{
                  backgroundColor: isActive || isPast ? "hsl(var(--primary))" : "hsl(var(--card))",
                  borderColor: isActive || isPast ? "hsl(var(--primary))" : "hsl(var(--border))",
                  scale: isActive ? 1.4 : 1,
                  boxShadow: isActive ? "0 0 20px hsl(var(--primary) / 0.6)" : "none"
                }}
                className="w-4 h-4 rounded-full border-2 transition-all duration-700 z-10"
              />
              <span className={`text-xs font-serif tracking-[0.2em] absolute top-8 whitespace-nowrap transition-colors duration-500 ${isActive ? 'text-primary' : isPast ? 'text-foreground/60' : 'text-muted-foreground/40'}`}>
                {isActive ? name : roman[i]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
