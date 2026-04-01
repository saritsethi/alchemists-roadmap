import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAlchemist } from "../../context/AlchemistContext";
import { Button } from "../ui/button";
import { TypewriterText } from "../ui/TypewriterText";

type QNode = {
  id: string;
  q: string;
  options: string[];
};

interface RippleState {
  id: number;
  x: number;
  y: number;
}

function RippleButton({
  onClick,
  selected,
  testId,
  children,
}: {
  onClick: () => void;
  selected: boolean;
  testId: string;
  children: React.ReactNode;
}) {
  const [ripples, setRipples] = useState<RippleState[]>([]);
  const counter = useRef(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = counter.current++;
    setRipples(prev => [...prev, { id, x, y }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 700);
    onClick();
  };

  return (
    <motion.button
      data-testid={testId}
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      className={`relative px-6 py-3 rounded-sm border text-md transition-all duration-500 overflow-hidden
        ${selected
          ? 'bg-primary/20 text-primary border-primary shadow-[0_0_15px_rgba(212,175,55,0.3)]'
          : 'bg-card/50 hover:bg-card hover:border-primary/50 text-foreground/80 border-primary/20'
        }
      `}
    >
      {children}
      <AnimatePresence>
        {ripples.map(r => (
          <motion.span
            key={r.id}
            initial={{ width: 0, height: 0, opacity: 0.5 }}
            animate={{ width: 250, height: 250, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            style={{ left: r.x - 125, top: r.y - 125 }}
            className="absolute rounded-full bg-primary/30 pointer-events-none"
          />
        ))}
      </AnimatePresence>
    </motion.button>
  );
}

export function Phase1Awakening() {
  const { setPersona, setPhase } = useAlchemist();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState(0);

  const role = answers['role'];
  const maturity = answers['maturity'];
  const industry = answers['industry'];

  const getQuestions = () => {
    const questions: QNode[] = [];
    questions.push({ id: 'role', q: 'What is your role?', options: ['CEO/Founder', 'Operations Lead', 'IT & Engineering', 'Marketing & Growth', 'Individual Contributor'] });

    if (role) {
      if (role === 'CEO/Founder') questions.push({ id: 'orgSize', q: 'How large is your organization?', options: ['1-10', '11-50', '51-200', '200+'] });
      else if (role === 'IT & Engineering') questions.push({ id: 'techStack', q: 'How would you describe your current tech stack?', options: ['Legacy on-premises', 'Modern cloud-native', 'Hybrid cloud/on-prem', 'Bleeding edge'] });
      else if (role === 'Operations Lead') questions.push({ id: 'focus', q: 'What is your primary operational focus?', options: ['Process efficiency', 'Cost reduction', 'Team performance', 'Risk management'] });
      else questions.push({ id: 'focus', q: 'What is your primary focus area?', options: ['Revenue growth', 'Customer experience', 'Product development', 'Brand awareness'] });
    }

    if (answers[questions[1]?.id]) {
      questions.push({ id: 'industry', q: 'What is your primary industry?', options: ['Healthcare', 'Finance', 'Retail', 'Manufacturing', 'Professional Services', 'Media', 'Education', 'Other'] });
    }

    if (industry) {
      if (industry === 'Healthcare') questions.push({ id: 'industryConcern', q: 'What worries you most?', options: ['Compliance & HIPAA', 'Patient data privacy', 'Diagnostic accuracy', 'Care coordination'] });
      else if (industry === 'Finance') questions.push({ id: 'industryConcern', q: 'What is your biggest concern?', options: ['Fraud detection', 'Regulatory risk', 'Customer trust', 'Algorithmic risk'] });
      else if (industry === 'Retail') questions.push({ id: 'industryConcern', q: 'What is your biggest concern?', options: ['Supply chain disruption', 'Personalization at scale', 'Inventory optimization', 'Customer churn'] });
      else if (industry === 'Manufacturing') questions.push({ id: 'industryConcern', q: 'What is your biggest concern?', options: ['Predictive maintenance', 'Quality control', 'Production automation', 'Supply chain risk'] });
      else if (industry === 'Education') questions.push({ id: 'industryConcern', q: 'What is your biggest concern?', options: ['Academic integrity', 'Personalized learning', 'Student outcomes', 'Data privacy'] });
      else questions.push({ id: 'industryConcern', q: 'What is your biggest concern?', options: ['Data privacy & security', 'Speed to market', 'ROI measurement', 'Workforce adoption'] });
    }

    if (answers['industryConcern']) {
      questions.push({ id: 'maturity', q: 'How far along is your AI journey?', options: ['Never started', 'Experimenting', 'Have some tools deployed', 'Actively scaling'] });
    }

    if (maturity) {
      if (['Never started', 'Experimenting'].includes(maturity)) {
        questions.push({ id: 'goal', q: 'What is your primary goal for AI?', options: ['Cut costs & save time', 'Understand my options first', 'Competitive advantage', 'Specific problem solving'] });
      } else {
        questions.push({ id: 'goal', q: 'What is your strategic AI ambition?', options: ['Competitive market dominance', 'Build AI-native products', 'Scale operations globally', 'Transform company culture'] });
      }
    }

    if (answers['goal']) {
      questions.push({ id: 'barrier', q: "What is your biggest barrier to AI adoption?", options: ['Budget constraints', 'Talent & skills gap', 'Executive buy-in', 'Security concerns', "Don't know where to start"] });
    }

    if (answers['barrier']) {
      questions.push({ id: 'time', q: 'What is your time horizon for seeing results?', options: ['This quarter', '6 months', '1 year', '3+ years'] });
    }

    return questions;
  };

  const currentQuestions = getQuestions();
  const visibleQuestions = currentQuestions.slice(0, currentStep + 1);

  const handleSelect = (qId: string, answer: string, index: number) => {
    setAnswers(prev => ({ ...prev, [qId]: answer }));
    if (index === currentStep) {
      setTimeout(() => setCurrentStep(s => s + 1), 350);
    }
  };

  const handleComplete = () => {
    setPersona({
      role: answers['role'] || '',
      orgSize: answers['orgSize'] || answers['techStack'] || answers['focus'],
      industry: answers['industry'] || '',
      aiMaturity: answers['maturity'] || '',
      primaryGoal: answers['goal'] || '',
      biggestBarrier: answers['barrier'] || '',
      timeHorizon: answers['time'] || '',
      industryConcern: answers['industryConcern']
    });
    setPhase(2);
  };

  return (
    <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full pt-12 pb-32">
      <h1 className="text-5xl font-serif text-primary text-center mb-16 tracking-wide drop-shadow-[0_0_10px_rgba(212,175,55,0.3)]">The Awakening</h1>
      <div className="space-y-20">
        {visibleQuestions.map((q, i) => (
          <motion.div
            key={q.id}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            <h2 className="text-2xl font-serif text-foreground/90 leading-relaxed border-l-2 border-primary/50 pl-6">
              {i === visibleQuestions.length - 1 ? (
                <TypewriterText text={q.q} speed={25} />
              ) : (
                q.q
              )}
            </h2>
            <div className="flex flex-wrap gap-4 pl-6">
              {q.options.map(opt => (
                <RippleButton
                  key={opt}
                  testId={`button-option-${q.id}-${opt.replace(/\s+/g, '-').toLowerCase()}`}
                  selected={answers[q.id] === opt}
                  onClick={() => handleSelect(q.id, opt, i)}
                >
                  {opt}
                </RippleButton>
              ))}
            </div>
          </motion.div>
        ))}
        {currentStep >= currentQuestions.length && currentQuestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="flex justify-center mt-20 pt-10 border-t border-primary/10"
          >
            <Button
              data-testid="button-complete-phase-1"
              size="lg"
              className="text-lg px-12 py-8 bg-primary/10 hover:bg-primary/20 border border-primary/50 text-primary font-serif tracking-widest uppercase shadow-[0_0_20px_rgba(212,175,55,0.1)] hover:shadow-[0_0_30px_rgba(212,175,55,0.3)] rounded-sm transition-all duration-700"
              onClick={handleComplete}
            >
              Embrace Your Destiny
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
