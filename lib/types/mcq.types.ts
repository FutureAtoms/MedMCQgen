// MCQ Generation Types

export type DifficultyLevel = 'Easy' | 'Normal' | 'Hard' | 'Very Hard' | 'Genius';

export type QuestionLength = '1-2 lines' | '3-4 lines' | '5-6 lines' | '7-8 lines max';

export type QuestionType = 'Factual' | 'Conceptual';

export type QuestionPattern =
  | 'SBA (Single Best Answer)'
  | 'Case-based'
  | 'Data interpretation'
  | 'Image-based'
  | 'Negative Question'
  | 'Assertion-Reasoning'
  | 'Matching Type'
  | 'True/False'
  | 'Fill in the blanks'
  | 'Calculation-based'
  | 'Clinical scenario'
  | 'Research-based'
  | 'Recent guidelines'
  | 'Mixed';

export type QuestionNature =
  | 'Image-based'
  | 'FMGE Pattern'
  | 'Recent NEET-PG'
  | 'INICET Pattern'
  | 'INI-SS Pattern'
  | 'NEET-SS Pattern'
  | 'Previous Year Repeat'
  | 'High Yield'
  | 'Difficult'
  | 'Tricky'
  | 'Must Know'
  | 'Recent Guidelines'
  | 'Clinical Vignette'
  | 'Standard';

export type ClinicalContext =
  | 'None'
  | 'Epidemic Investigation'
  | 'Community Diagnosis'
  | 'Health Program Implementation'
  | 'Disease Surveillance'
  | 'Vaccine Schedule'
  | 'Nutritional Assessment'
  | 'Environmental Health'
  | 'Occupational Health'
  | 'Biostatistics Application'
  | 'Research Methodology'
  | 'Health System Management'
  | 'Disaster Response'
  | 'Family Planning Clinic'
  | 'Antenatal Care'
  | 'Child Health Clinic'
  | 'Geriatric Care'
  | 'Mental Health Assessment'
  | 'Hospital Management'
  | 'Health Education Campaign'
  | 'Policy Implementation';

export type ExamType =
  | 'NEET-PG'
  | 'INICET'
  | 'INI-SS'
  | 'NEET-SS'
  | 'FMGE'
  | 'AIIMS'
  | 'DM'
  | 'DNB';

export type AIProvider = 'claude' | 'openai' | 'grok' | 'glm';

export interface MCQGenerationParams {
  // Basic parameters
  topic: string;
  difficulty: DifficultyLevel;
  questionLength: QuestionLength;
  questionType: QuestionType;
  pattern: QuestionPattern;
  clinicalContext?: ClinicalContext;
  trapQuestion: boolean;

  // Advanced parameters (optional)
  nature?: QuestionNature[];
  specialInstructions?: string;

  // Metadata
  chapter?: string;
  subtopic?: string;
  examType?: ExamType;
}

export interface MCQOption {
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
  explanation?: string;
}

export interface GeneratedMCQ {
  id: string;
  topic: string;
  difficulty: DifficultyLevel;
  hashtags: string[];
  question: string;
  options: MCQOption[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  references: string[];
  incorrectOptions: {
    letter: 'A' | 'B' | 'C' | 'D';
    reason: string;
  }[];
  takeHomeMessage: string[];
  trapElement?: string;

  // Metadata
  chapter?: string;
  subtopic?: string;
  generatedAt: Date;
  aiProvider: AIProvider;
}

export interface SavedMCQ extends GeneratedMCQ {
  savedAt: Date;
}

export interface MultiQuestionConfig {
  questionNumber: number;
  difficulty: DifficultyLevel;
  questionLength: QuestionLength;
  pattern: QuestionPattern;
  clinicalContext?: ClinicalContext;
  chapter?: string;
  subtopic?: string;
  factual: boolean;
  trap: boolean;
}

export interface GenerationProgress {
  current: number;
  total: number;
  mode: 'single' | 'batch' | 'multi-question' | 'auto-generate' | 'different-topics';
  currentTopic?: string;
}

export interface ExportOptions {
  format: 'csv' | 'excel' | 'pdf' | 'text';
  questions: GeneratedMCQ[];
  includeAnswers: boolean;
}

export interface Chapter {
  id: string;
  name: string;
  subtopics: string[];
}
