'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Experiment, LearningModule, AssessmentStage } from '@/types';
import { DEMO_TREADMILL_A, DEMO_TREADMILL_B, LEARNING_MODULES, ASSESSMENT_STAGES } from '@/data/demo-data';

interface AppState {
  experiments: Experiment[];
  currentExperiment: Experiment | null;
  learningModules: LearningModule[];
  setLearningModules: (updater: (prev: LearningModule[]) => LearningModule[]) => void;
  assessmentStages: AssessmentStage[];
  theme: 'light' | 'dark';
  demoMode: boolean;
  assessmentTimer: number;
  assessmentActive: boolean;
  assessmentPaused: boolean;
  
  // Actions
  createExperiment: (name: string, description: string) => Experiment;
  setCurrentExperiment: (exp: Experiment | null) => void;
  updateExperiment: (exp: Experiment) => void;
  deleteExperiment: (id: string) => void;
  toggleTheme: () => void;
  setDemoMode: (mode: boolean) => void;
  startAssessment: () => void;
  pauseAssessment: () => void;
  resumeAssessment: () => void;
  resetAssessment: () => void;
  tickAssessment: () => void;
  updateAssessmentStage: (id: number, updates: Partial<AssessmentStage>) => void;
  updateLearningModule: (id: string, updates: Partial<LearningModule>) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [experiments, setExperiments] = useState<Experiment[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('mashiimports-experiments');
      if (stored) return JSON.parse(stored);
    }
    return [];
  });
  
  const [currentExperiment, setCurrentExperiment] = useState<Experiment | null>(null);
  const [learningModules, setLearningModulesState] = useState<LearningModule[]>(LEARNING_MODULES);
  const [assessmentStages, setAssessmentStages] = useState<AssessmentStage[]>(ASSESSMENT_STAGES);
  
  const setLearningModules = (updater: (prev: LearningModule[]) => LearningModule[]) => {
    setLearningModulesState(updater);
  };
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('mashiimports-theme') as 'light' | 'dark') || 'light';
    }
    return 'light';
  });
  const [demoMode, setDemoMode] = useState(true);
  const [assessmentTimer, setAssessmentTimer] = useState(30 * 60);
  const [assessmentActive, setAssessmentActive] = useState(false);
  const [assessmentPaused, setAssessmentPaused] = useState(false);
  
  useEffect(() => {
    localStorage.setItem('mashiimports-experiments', JSON.stringify(experiments));
  }, [experiments]);
  
  useEffect(() => {
    localStorage.setItem('mashiimports-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
  
  const createExperiment = (name: string, description: string): Experiment => {
    const newExp: Experiment = {
      id: `exp-${Date.now()}`,
      name,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      runs: [],
      currentRun: 0,
      learningNotes: '',
    };
    setExperiments(prev => [...prev, newExp]);
    return newExp;
  };
  
  const updateExperiment = (exp: Experiment) => {
    setExperiments(prev => prev.map(e => e.id === exp.id ? { ...exp, updatedAt: new Date().toISOString() } : e));
    if (currentExperiment?.id === exp.id) {
      setCurrentExperiment({ ...exp, updatedAt: new Date().toISOString() });
    }
  };
  
  const deleteExperiment = (id: string) => {
    setExperiments(prev => prev.filter(e => e.id !== id));
    if (currentExperiment?.id === id) {
      setCurrentExperiment(null);
    }
  };
  
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  
  const startAssessment = () => {
    setAssessmentTimer(30 * 60);
    setAssessmentActive(true);
    setAssessmentPaused(false);
    setAssessmentStages(prev => prev.map(s => ({ ...s, completed: false, notes: '' })));
  };
  
  const pauseAssessment = () => setAssessmentPaused(true);
  const resumeAssessment = () => setAssessmentPaused(false);
  
  const resetAssessment = () => {
    setAssessmentTimer(30 * 60);
    setAssessmentActive(false);
    setAssessmentPaused(false);
    setAssessmentStages(prev => prev.map(s => ({ ...s, completed: false, notes: '' })));
  };
  
  const tickAssessment = () => {
    if (assessmentActive && !assessmentPaused && assessmentTimer > 0) {
      setAssessmentTimer(prev => prev - 1);
    }
  };
  
  const updateAssessmentStage = (id: number, updates: Partial<AssessmentStage>) => {
    setAssessmentStages(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };
  
  const updateLearningModule = (id: string, updates: Partial<LearningModule>) => {
    setLearningModules(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };
  
  useEffect(() => {
    const interval = setInterval(tickAssessment, 1000);
    return () => clearInterval(interval);
  }, [assessmentActive, assessmentPaused]);
  
  return (
    <AppContext.Provider value={{
      experiments,
      currentExperiment,
      learningModules,
      assessmentStages,
      theme,
      demoMode,
      assessmentTimer,
      assessmentActive,
      assessmentPaused,
      createExperiment,
      setCurrentExperiment,
      updateExperiment,
      deleteExperiment,
      toggleTheme,
      setDemoMode,
      startAssessment,
      pauseAssessment,
      resumeAssessment,
      resetAssessment,
      updateAssessmentStage,
      updateLearningModule,
      setLearningModules,
      tickAssessment,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
