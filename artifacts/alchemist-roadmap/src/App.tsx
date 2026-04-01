import { AlchemistProvider, useAlchemist } from "./context/AlchemistContext";
import { ConstellationProgress } from "./components/quest/ConstellationProgress";
import { Phase1Awakening } from "./components/quest/Phase1Awakening";
import { Phase2Tarot } from "./components/quest/Phase2Tarot";
import { Phase3Discovery } from "./components/quest/Phase3Discovery";
import { Phase4Forge } from "./components/quest/Phase4Forge";
import { Phase5Council } from "./components/quest/Phase5Council";
import { Phase6Refinement } from "./components/quest/Phase6Refinement";
import { QuestBackground } from "./components/ui/QuestBackground";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function QuestApp() {
  const { currentPhase } = useAlchemist();
  const isPhase6 = currentPhase === 6;

  return (
    <div className={`${isPhase6 ? "h-[100dvh] overflow-hidden" : "min-h-[100dvh]"} w-full bg-background text-foreground flex flex-col items-center relative`}>
      <QuestBackground phase={currentPhase} />

      <div className={`w-full max-w-5xl px-4 pt-8 pb-4 z-10 flex flex-col ${isPhase6 ? "flex-1 overflow-hidden" : ""}`}>
        <ConstellationProgress />

        <div className={`w-full mt-8 flex ${isPhase6 ? "flex-1 min-h-0" : "py-8"}`}>
          <AnimatePresence mode="wait">
            {currentPhase === 1 && (
              <PhaseWrapper key="p1"><Phase1Awakening /></PhaseWrapper>
            )}
            {currentPhase === 2 && (
              <PhaseWrapper key="p2"><Phase2Tarot /></PhaseWrapper>
            )}
            {currentPhase === 3 && (
              <PhaseWrapper key="p3"><Phase3Discovery /></PhaseWrapper>
            )}
            {currentPhase === 4 && (
              <PhaseWrapper key="p4"><Phase4Forge /></PhaseWrapper>
            )}
            {currentPhase === 5 && (
              <PhaseWrapper key="p5"><Phase5Council /></PhaseWrapper>
            )}
            {currentPhase === 6 && (
              <PhaseWrapper key="p6" flex1><Phase6Refinement /></PhaseWrapper>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function PhaseWrapper({ children, flex1 }: { children: React.ReactNode; flex1?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className={`w-full ${flex1 ? "flex-1 flex flex-col min-h-0" : ""}`}
    >
      {children}
    </motion.div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AlchemistProvider>
          <QuestApp />
        </AlchemistProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
