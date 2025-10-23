import { create } from 'zustand';
import {
  GeneratedMCQ,
  MCQGenerationParams,
  AIProvider,
  GenerationProgress,
  DifficultyLevel,
  QuestionLength,
  QuestionPattern,
  ClinicalContext
} from '../types/mcq.types';

interface MCQStore {
  // Generated MCQs
  generatedMCQs: GeneratedMCQ[];
  currentIndex: number;

  // Generation parameters
  params: MCQGenerationParams;
  selectedProvider: AIProvider;

  // Progress tracking
  progress: GenerationProgress | null;
  isGenerating: boolean;
  error: string | null;

  // Actions
  setParams: (params: Partial<MCQGenerationParams>) => void;
  setProvider: (provider: AIProvider) => void;
  addGeneratedMCQ: (mcq: GeneratedMCQ) => void;
  setGeneratedMCQs: (mcqs: GeneratedMCQ[]) => void;
  setCurrentIndex: (index: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  clearMCQs: () => void;

  // Progress
  setProgress: (progress: GenerationProgress | null) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  setError: (error: string | null) => void;

  // Reset
  reset: () => void;
}

const defaultParams: MCQGenerationParams = {
  topic: '',
  difficulty: 'Normal' as DifficultyLevel,
  questionLength: '3-4 lines' as QuestionLength,
  questionType: 'Conceptual',
  pattern: 'SBA (Single Best Answer)' as QuestionPattern,
  clinicalContext: 'None' as ClinicalContext,
  trapQuestion: false,
  nature: [],
  specialInstructions: '',
};

export const useMCQStore = create<MCQStore>((set, get) => ({
  // Initial state
  generatedMCQs: [],
  currentIndex: 0,
  params: defaultParams,
  selectedProvider: 'claude',
  progress: null,
  isGenerating: false,
  error: null,

  // Actions
  setParams: (params) =>
    set((state) => ({
      params: { ...state.params, ...params },
    })),

  setProvider: (provider) =>
    set({ selectedProvider: provider }),

  addGeneratedMCQ: (mcq) =>
    set((state) => ({
      generatedMCQs: [...state.generatedMCQs, mcq],
      currentIndex: state.generatedMCQs.length, // Move to newly added question
    })),

  setGeneratedMCQs: (mcqs) =>
    set({
      generatedMCQs: mcqs,
      currentIndex: mcqs.length > 0 ? 0 : 0,
    }),

  setCurrentIndex: (index) =>
    set({ currentIndex: index }),

  nextQuestion: () =>
    set((state) => ({
      currentIndex: Math.min(state.currentIndex + 1, state.generatedMCQs.length - 1),
    })),

  previousQuestion: () =>
    set((state) => ({
      currentIndex: Math.max(state.currentIndex - 1, 0),
    })),

  clearMCQs: () =>
    set({
      generatedMCQs: [],
      currentIndex: 0,
      error: null,
      progress: null,
    }),

  setProgress: (progress) =>
    set({ progress }),

  setIsGenerating: (isGenerating) =>
    set({ isGenerating }),

  setError: (error) =>
    set({ error }),

  reset: () =>
    set({
      generatedMCQs: [],
      currentIndex: 0,
      params: defaultParams,
      selectedProvider: 'claude',
      progress: null,
      isGenerating: false,
      error: null,
    }),
}));
