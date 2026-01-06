import React, { createContext, useContext, useState, ReactNode } from 'react';

interface QuizData {
  sessionId: string | null;
  name: string;
  birthDate: string;
  zodiacSign: string;
  zodiacMessage: string;
  stage1: Record<string, string>;
  stage2: string[];
  stage3: Record<string, string>;
  stage4: string[];
  stage5: string;
  stage6Title: string;
  stage6Intuition: string;
  stage7Dream: string;
  stage8Phone: string;
}

interface QuizContextType {
  currentStage: number;
  quizData: QuizData;
  setCurrentStage: (stage: number) => void;
  updateQuizData: (data: Partial<QuizData>) => void;
  nextStage: () => void;
  previousStage: () => void;
  progress: number;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function QuizProvider({ children }: { children: ReactNode }) {
  const [currentStage, setCurrentStage] = useState(0);
  const [quizData, setQuizData] = useState<QuizData>({
    sessionId: null,
    name: '',
    birthDate: '',
    zodiacSign: '',
    zodiacMessage: '',
    stage1: {},
    stage2: [],
    stage3: {},
    stage4: [],
    stage5: '',
    stage6Title: '',
    stage6Intuition: '',
    stage7Dream: '',
    stage8Phone: '',
  });

  const updateQuizData = (data: Partial<QuizData>) => {
    setQuizData((prev) => ({ ...prev, ...data }));
  };

  const nextStage = () => {
    setCurrentStage((prev) => Math.min(prev + 1, 9));
  };

  const previousStage = () => {
    setCurrentStage((prev) => Math.max(prev - 1, 0));
  };

  const progress = (currentStage / 9) * 100;

  return (
    <QuizContext.Provider
      value={{
        currentStage,
        quizData,
        setCurrentStage,
        updateQuizData,
        nextStage,
        previousStage,
        progress,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (context === undefined) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}
