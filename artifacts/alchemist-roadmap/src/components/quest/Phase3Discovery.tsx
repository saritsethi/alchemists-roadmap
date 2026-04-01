import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAlchemist } from "../../context/AlchemistContext";
import { useListGuests } from "@workspace/api-client-react";
import { Textarea } from "../ui/textarea";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/tooltip";

const BUCKETS = [
  { id: "automation", label: "The Hand", subtitle: "Automation", desc: "Systems that act. The tools and workflows that extend your reach.", color: "text-cyan-400", borderColor: "border-cyan-400/60", bgColor: "bg-cyan-400/5" },
  { id: "literacy", label: "The Mind", subtitle: "AI Literacy", desc: "People who understand. The culture and skills of your organization.", color: "text-violet-400", borderColor: "border-violet-400/60", bgColor: "bg-violet-400/5" },
  { id: "risk", label: "The Shield", subtitle: "Risk Management", desc: "Structures that protect. Governance, compliance, and safety.", color: "text-rose-400", borderColor: "border-rose-400/60", bgColor: "bg-rose-400/5" },
] as const;

type BucketId = "automation" | "literacy" | "risk";

function CircularProgress({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(value / max, 1);
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);

  return (
    <svg width="36" height="36" className="shrink-0">
      <circle cx="18" cy="18" r={radius} stroke="currentColor" strokeWidth="2.5" fill="none" className="opacity-10" />
      <circle
        cx="18" cy="18" r={radius}
        stroke="currentColor" strokeWidth="2.5" fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 18 18)"
        style={{ transition: "stroke-dashoffset 0.4s ease" }}
        className={color.replace("text-", "stroke-")}
      />
      <text x="18" y="22" textAnchor="middle" fontSize="9" fill="currentColor" className="opacity-70 font-sans">
        {value}/{max}
      </text>
    </svg>
  );
}

export function Phase3Discovery() {
  const { persona, selectedGuestIds, setPhase, setBucketAnswers } = useAlchemist();
  const { data: guestsData } = useListGuests();
  const [activeTab, setActiveTab] = useState<BucketId>("automation");
  const [visitedTabs, setVisitedTabs] = useState<Set<BucketId>>(new Set(["automation"]));
  const [answers, setAnswers] = useState<Record<string, Record<number, string>>>({
    automation: {}, literacy: {}, risk: {},
  });

  const questions: Record<BucketId, { q: string }[]> = {
    automation: [
      { q: `As a ${persona?.role || "leader"}, what repetitive task drains the most energy from your week?` },
      { q: "If an AI could perfectly execute one process in your department, what would it be?" },
      { q: `Given your goal to ${persona?.primaryGoal?.toLowerCase() || "improve operations"}, where do you see the most immediate AI leverage?` },
    ],
    literacy: [
      { q: `How comfortable is your current team with AI at your "${persona?.aiMaturity || "current"}" stage?` },
      { q: "What is the biggest misconception about AI among your peers right now?" },
      { q: `To overcome "${persona?.biggestBarrier || "your challenges"}," what new skills must your team acquire?` },
    ],
    risk: [
      { q: `In ${persona?.industry || "your industry"}, what failure mode keeps you up at night?` },
      { q: `Regarding "${persona?.industryConcern || "data security"}," how do you plan to protect your organization?` },
      { q: "What guardrails must be in place before you trust an AI with critical decisions?" },
    ],
  };

  const handleAnswer = (bucket: string, qIndex: number, val: string) => {
    setAnswers(prev => ({
      ...prev,
      [bucket]: { ...prev[bucket], [qIndex]: val },
    }));
  };

  const getProgress = (bucketId: BucketId) => {
    const qs = questions[bucketId];
    return qs.filter((_, i) => !!answers[bucketId]?.[i] && answers[bucketId][i].length > 5).length;
  };

  const isComplete = BUCKETS.every(b => getProgress(b.id) === questions[b.id].length);

  const handleTabClick = (tabId: BucketId) => {
    setActiveTab(tabId);
    setVisitedTabs(prev => new Set(prev).add(tabId));
  };

  const handleComplete = () => {
    setBucketAnswers({
      automation: questions.automation.map((q, i) => ({ question: q.q, answer: answers.automation[i] || "" })),
      literacy: questions.literacy.map((q, i) => ({ question: q.q, answer: answers.literacy[i] || "" })),
      risk: questions.risk.map((q, i) => ({ question: q.q, answer: answers.risk[i] || "" })),
    });
    setPhase(4);
  };

  const allTabsVisited = BUCKETS.every(b => visitedTabs.has(b.id));

  const bucketGuestIndex = activeTab === "automation" ? 0 : activeTab === "literacy" ? 1 : 2;
  const speakingGuestId = selectedGuestIds[bucketGuestIndex] ?? selectedGuestIds[0];
  const speakingGuest = guestsData?.guests.find(g => g.id === speakingGuestId);

  const incompleteBuckets = BUCKETS.filter(b => getProgress(b.id) < questions[b.id].length).map(b => b.subtitle);

  return (
    <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full pt-8" style={{ paddingBottom: "100px" }}>
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl font-serif text-primary text-center mb-4 drop-shadow-[0_0_20px_rgba(212,175,55,0.4)] text-shimmer"
      >
        The Discovery
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-foreground/70 text-center max-w-2xl mx-auto mb-8 font-serif text-xl italic px-4"
      >
        "Before we forge your path, we must understand the raw materials of your organization."
      </motion.p>

      <AnimatePresence>
        {!allTabsVisited && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-6 mx-auto text-center px-4 py-2.5 rounded-full border border-primary/30 bg-primary/5 backdrop-blur-sm"
          >
            <span className="text-xs uppercase tracking-widest text-primary/70">
              Open each chalice to answer its questions
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex border-b-2 border-primary/10 mb-10 gap-0">
        {BUCKETS.map(b => {
          const progress = getProgress(b.id);
          const total = questions[b.id].length;
          const isActive = activeTab === b.id;
          const isVisited = visitedTabs.has(b.id);
          const isFullyComplete = progress === total;

          return (
            <button
              key={b.id}
              data-testid={`tab-bucket-${b.id}`}
              onClick={() => handleTabClick(b.id)}
              className={`flex-1 py-5 px-3 flex flex-col items-center gap-2 transition-all duration-500 border-b-2 relative overflow-hidden
                ${isActive
                  ? `border-primary text-primary ${b.bgColor}`
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-card/50"}
              `}
              style={!isVisited ? { animation: "tab-pulse-ring 2s cubic-bezier(0.4,0,0.6,1) infinite" } : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              {!isVisited && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary animate-pulse" />
              )}
              {isFullyComplete && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-green-400/80" />
              )}
              <div className="flex items-center gap-2">
                <span className="font-serif text-base hidden sm:inline font-semibold">{b.label}</span>
                <span className={`font-serif text-sm sm:text-base ${isActive ? b.color : ""}`}>{b.subtitle}</span>
              </div>
              <div className={`${isActive ? "" : "opacity-40"} transition-opacity duration-300`}>
                <CircularProgress value={progress} max={total} color={b.color} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-[400px]">
        {BUCKETS.map(b => activeTab === b.id && (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-8"
          >
            <motion.div
              key={speakingGuestId || "none"}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-center gap-4 mb-6 px-5 py-4 border rounded-sm backdrop-blur-sm w-full max-w-md ${b.borderColor} ${b.bgColor}`}
            >
              {speakingGuest?.imageUrl ? (
                <img
                  src={speakingGuest.imageUrl}
                  alt={speakingGuest.name}
                  className="w-12 h-12 rounded-full border border-primary/40 object-cover grayscale opacity-80 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full border border-primary/40 flex items-center justify-center bg-background/60 shrink-0">
                  <span className="text-primary text-lg font-serif">
                    {speakingGuest ? speakingGuest.name.charAt(0) : "?"}
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-serif text-sm text-primary truncate">
                  {speakingGuest?.name || "Your Guide"}
                </div>
                {(speakingGuest as { company?: string } | undefined)?.company && (
                  <div className="text-[10px] uppercase tracking-wider text-foreground/40 truncate">
                    {(speakingGuest as { company?: string }).company}
                  </div>
                )}
                <div className="text-[10px] uppercase tracking-wider text-primary/50 truncate">
                  {speakingGuest?.specialty || "AI Strategy Expert"}
                </div>
              </div>
              <span className="flex gap-0.5 shrink-0">
                {[0, 1, 2].map(dot => (
                  <span
                    key={dot}
                    className="w-1.5 h-1.5 rounded-full bg-primary/60"
                    style={{ animation: `blink 1.2s ${dot * 0.25}s infinite` }}
                  />
                ))}
              </span>
            </motion.div>

            <div className="gold-divider mb-6" />
            <p className={`text-center ${b.color} tracking-widest uppercase text-sm mb-8 font-serif`}>{b.desc}</p>

            {questions[b.id as BucketId].map((q, i) => (
              <div key={i} className="bg-card/50 border border-primary/10 rounded-sm p-8 shadow-lg backdrop-blur-sm card-glow">
                <h3 className="text-xl font-serif text-foreground/90 mb-6 leading-relaxed">
                  <span className={`mr-4 opacity-50 font-sans text-base ${b.color}`}>0{i + 1}</span>
                  {q.q}
                </h3>
                <Textarea
                  data-testid={`textarea-bucket-${b.id}-${i}`}
                  value={answers[b.id]?.[i] || ""}
                  onChange={(e) => handleAnswer(b.id, i, e.target.value)}
                  placeholder="Record your insights here..."
                  className="min-h-[120px] bg-background/30 border-primary/20 focus-visible:ring-primary/50 focus-visible:border-primary text-foreground resize-none font-serif text-lg p-4 rounded-sm placeholder:italic placeholder:text-muted-foreground/50"
                />
              </div>
            ))}
          </motion.div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 flex justify-center pb-6 pt-4" style={{ background: "linear-gradient(to top, rgba(10,14,23,0.95) 70%, transparent)" }}>
        <div className="flex flex-col items-center gap-2 w-full max-w-md px-4">
          {!isComplete && incompleteBuckets.length > 0 && (
            <p className="text-[11px] text-foreground/40 uppercase tracking-widest text-center">
              Still needed: {incompleteBuckets.join(" · ")}
            </p>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="w-full max-w-sm inline-block" tabIndex={isComplete ? -1 : 0}>
                <button
                  data-testid="button-complete-phase-3"
                  disabled={!isComplete}
                  onClick={handleComplete}
                  className={`w-full py-4 rounded-sm font-serif tracking-widest uppercase text-base transition-all duration-700 border
                    ${isComplete
                      ? "bg-primary/15 hover:bg-primary/25 border-primary/60 text-primary shadow-[0_0_25px_rgba(212,175,55,0.2)] hover:shadow-[0_0_40px_rgba(212,175,55,0.4)] cursor-pointer"
                      : "bg-card/30 border-primary/20 text-primary/30 cursor-not-allowed pointer-events-none"
                    }
                  `}
                >
                  Forge the Roadmap
                </button>
              </span>
            </TooltipTrigger>
            {!isComplete && (
              <TooltipContent side="top" className="bg-card border border-primary/20 text-foreground/80 text-xs max-w-xs">
                Complete all questions in: {incompleteBuckets.join(", ")}
              </TooltipContent>
            )}
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
