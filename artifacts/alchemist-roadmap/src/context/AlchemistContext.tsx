import { createContext, useContext, useState, ReactNode } from 'react';
import type { Persona, BucketAnswers, RoadmapResponse } from '@workspace/api-client-react';

interface AlchemistState {
  currentPhase: number;
  setPhase: (phase: number) => void;
  persona: Persona | null;
  setPersona: (p: Persona) => void;
  selectedGuestIds: string[];
  setSelectedGuestIds: (ids: string[]) => void;
  bucketAnswers: BucketAnswers | null;
  setBucketAnswers: (b: BucketAnswers) => void;
  roadmap: RoadmapResponse | null;
  setRoadmap: (r: RoadmapResponse | null) => void;
  wisdomScore: number;
  setWisdomScore: (s: number | ((prev: number) => number)) => void;
  summonCount: number;
  incrementSummonCount: () => void;
}

const AlchemistContext = createContext<AlchemistState | undefined>(undefined);

export function AlchemistProvider({ children }: { children: ReactNode }) {
  const [currentPhase, setPhase] = useState(1);
  const [persona, setPersona] = useState<Persona | null>(null);
  const [selectedGuestIds, setSelectedGuestIds] = useState<string[]>([]);
  const [bucketAnswers, setBucketAnswers] = useState<BucketAnswers | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);
  const [wisdomScore, setWisdomScore] = useState(0);
  const [summonCount, setSummonCount] = useState(0);

  const incrementSummonCount = () => setSummonCount(prev => prev + 1);

  return (
    <AlchemistContext.Provider value={{
      currentPhase, setPhase,
      persona, setPersona,
      selectedGuestIds, setSelectedGuestIds,
      bucketAnswers, setBucketAnswers,
      roadmap, setRoadmap,
      wisdomScore, setWisdomScore,
      summonCount, incrementSummonCount
    }}>
      {children}
    </AlchemistContext.Provider>
  );
}

export function useAlchemist() {
  const context = useContext(AlchemistContext);
  if (!context) throw new Error("useAlchemist must be used within AlchemistProvider");
  return context;
}
