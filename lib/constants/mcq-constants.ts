import { Chapter, DifficultyLevel, QuestionLength, QuestionPattern, ClinicalContext, QuestionNature } from '../types/mcq.types';

// Difficulty Levels
export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  'Easy',
  'Normal',
  'Hard',
  'Very Hard',
  'Genius'
];

// Question Lengths
export const QUESTION_LENGTHS: QuestionLength[] = [
  '1-2 lines',
  '3-4 lines',
  '5-6 lines',
  '7-8 lines max'
];

// Question Patterns
export const QUESTION_PATTERNS: QuestionPattern[] = [
  'SBA (Single Best Answer)',
  'Case-based',
  'Data interpretation',
  'Image-based',
  'Negative Question',
  'Assertion-Reasoning',
  'Matching Type',
  'True/False',
  'Fill in the blanks',
  'Calculation-based',
  'Clinical scenario',
  'Research-based',
  'Recent guidelines',
  'Mixed'
];

// Clinical Contexts
export const CLINICAL_CONTEXTS: ClinicalContext[] = [
  'None',
  'Epidemic Investigation',
  'Community Diagnosis',
  'Health Program Implementation',
  'Disease Surveillance',
  'Vaccine Schedule',
  'Nutritional Assessment',
  'Environmental Health',
  'Occupational Health',
  'Biostatistics Application',
  'Research Methodology',
  'Health System Management',
  'Disaster Response',
  'Family Planning Clinic',
  'Antenatal Care',
  'Child Health Clinic',
  'Geriatric Care',
  'Mental Health Assessment',
  'Hospital Management',
  'Health Education Campaign',
  'Policy Implementation'
];

// Question Natures
export const QUESTION_NATURES: QuestionNature[] = [
  'Image-based',
  'FMGE Pattern',
  'Recent NEET-PG',
  'INICET Pattern',
  'INI-SS Pattern',
  'NEET-SS Pattern',
  'Previous Year Repeat',
  'High Yield',
  'Difficult',
  'Tricky',
  'Must Know',
  'Recent Guidelines',
  'Clinical Vignette',
  'Standard'
];

// Community Medicine Chapters - Complete list from textbook (25 chapters)
export const COMMUNITY_MEDICINE_CHAPTERS: Chapter[] = [
  {
    id: 'history-medicine',
    name: '1. History of Medicine',
    subtopics: [
      'Evolution of medicine',
      'Changing concepts in public health',
      'History of Community Medicine'
    ]
  },
  {
    id: 'epidemiology',
    name: '2. Epidemiology',
    subtopics: [
      'Definitions and Concepts (Epidemiology)',
      'Disease Causation, Measurements & Milestones in Epidemiology'
    ]
  },
  {
    id: 'health-disease',
    name: '3. Health and Disease',
    subtopics: [
      'Introduction to Health & Disease',
      'Definitions & Concepts Health & Disease',
      'PQLI, HDI, MDPI, BPL',
      'Eradication, Surveillance, Levels of Prevention, Spectrum of Disease, ICD-11',
      'Cases & Carriers, Iceberg Phenomenon, Quarantine, Indicators in Health'
    ]
  },
  {
    id: 'vaccines',
    name: '4. Vaccines and Cold Chain',
    subtopics: [
      'Introduction to Vaccines and Cold Chain',
      'Concepts and Classifications (Vaccines and Cold Chain)',
      'NIS 2023-24, Contraindications, AEFIs',
      'Cold Chain, Open Vial Policy',
      'Lyophilized Vaccines, Strains, New Programs, Milestones',
      'Important, New & Covid Vaccines, Immunoglobulins'
    ]
  },
  {
    id: 'screening',
    name: '5. Screening of Disease',
    subtopics: [
      'Introduction to Screening of Disease',
      'Definitions & Concepts (Screening of Disease)',
      'Properties of Screening Test',
      'Bayes\' Theorem, ROC, Precision & Accuracy, LR'
    ]
  },
  {
    id: 'communicable-diseases',
    name: '6. Communicable Diseases',
    subtopics: [
      'Introduction to Communicable Diseases',
      'General Epidemiology',
      'Respiratory Infections',
      'Covid-19 Disease, Mucormycosis',
      'Intestinal Infections',
      'VBD, Arboviral & Viral Infections',
      'Emerging and Re-Emerging Infections'
    ]
  },
  {
    id: 'ncd',
    name: '7. Non-communicable Diseases',
    subtopics: [
      'Introduction to Non-communicable Diseases',
      'CHD, HTN, DM, RF',
      'Cancers, Obesity, Blindness'
    ]
  },
  {
    id: 'health-programs',
    name: '8. Health Programs in India, Schemes, Acts',
    subtopics: [
      'Introduction to Health Programs',
      'NTEP, RNTCP',
      'NPCBVI, NACP',
      'NVBDCP, NLEP',
      'Other NHPs, New NHPs of India',
      'Health Schemes, Strategies, Initiatives, Policies, Legislations'
    ]
  },
  {
    id: 'demography',
    name: '9. Demography and Health',
    subtopics: [
      'Introduction to Demography and Health',
      'Definitions & Concepts (Demography and Health)',
      'Data Collection Systems, Indicators'
    ]
  },
  {
    id: 'family-planning',
    name: '10. Family Planning and Contraception',
    subtopics: [
      'Introduction to Family Planning & Contraception',
      'History, Definitions & Concepts (Family Planning & Contraception)',
      'Natural, Barrier Methods',
      'IUDs, OCPs',
      'Other Methods, Guidelines, Initiatives'
    ]
  },
  {
    id: 'preventive-medicine',
    name: '11. Preventive Obstetrics, Paediatrics & Geriatrics',
    subtopics: [
      'Introduction to Preventive Obstetrics, Paediatrics & Geriatrics',
      'Preventive Obstetrics, MCH Indicators',
      'Preventive Paediatrics',
      'Preventive Geriatrics, NPOP, NPHCE'
    ]
  },
  {
    id: 'nutrition',
    name: '12. Nutrition and Health',
    subtopics: [
      'Introduction to Nutrition',
      'Definitions & Concepts (Nutrition)',
      'RDA, Rich Sources',
      'Nutritional Deficiencies',
      'Food Standards & Adulteration, Miscellaneous'
    ]
  },
  {
    id: 'environment',
    name: '13. Environment and Health',
    subtopics: [
      'Introduction to Environment & Health',
      'Water',
      'Air',
      'Light, Sound, Housing, Radiation, Waste Disposal',
      'Medical Entomology'
    ]
  },
  {
    id: 'social-sciences',
    name: '14. Social Sciences and Health',
    subtopics: [
      'Introduction to Social Sciences and Health',
      'Definitions & Concepts, Sociology',
      'Social Psychology, IQ, Interview',
      'Family Systems',
      'SES, Social Security, Health Economics'
    ]
  },
  {
    id: 'occupational-health',
    name: '15. Occupational Health',
    subtopics: [
      'Introduction to Occupational Health',
      'Classification of occupational disease',
      'Other Occupational Diseases, Ergonomics',
      'ESI Act, Factory Act'
    ]
  },
  {
    id: 'biomedical-waste',
    name: '16. Biomedical Waste Management',
    subtopics: [
      'Introduction to Biomedical Waste Management',
      'BMW Management in India'
    ]
  },
  {
    id: 'disaster-management',
    name: '17. Disaster Management',
    subtopics: [
      'Introduction to Disaster Management',
      'Definitions & Concepts',
      'Triage, PDP, DM in India'
    ]
  },
  {
    id: 'genetics',
    name: '18. Genetics and Health',
    subtopics: [
      'Introduction to Genetics',
      'Genetics & Health'
    ]
  },
  {
    id: 'mental-health',
    name: '19. Mental Health',
    subtopics: [
      'Introduction to Mental Health',
      'Mental Health Disorders in India',
      'NMHP 1982, NMH Care Act 2011'
    ]
  },
  {
    id: 'health-communication',
    name: '20. Health Communication',
    subtopics: [
      'Health Communication Process, Types, Approaches',
      'Health Communication Methods',
      'DP Communication, H. Education, Mass Media'
    ]
  },
  {
    id: 'health-planning',
    name: '21. Health Planning',
    subtopics: [
      'Introduction to Health Planning',
      'Definitions and Concepts (Health Planning)',
      'Health Planning Committees'
    ]
  },
  {
    id: 'health-management',
    name: '22. Health Management',
    subtopics: [
      'Introduction to Health Management',
      'Health Management Techniques',
      'Inventory Control'
    ]
  },
  {
    id: 'healthcare-system',
    name: '23. Health Care System in India',
    subtopics: [
      'Introduction to Health Care System in India',
      'Primary Health Care',
      'Levels, Centres, Workers, Norms',
      'PRIs, AYUSH, Other Systems'
    ]
  },
  {
    id: 'international-health',
    name: '24. International Health',
    subtopics: [
      'Introduction to International Health',
      'International H. Agencies',
      'SDGs, Bioterrorism, Biosafety Levels',
      'IHR, Lists of Diseases'
    ]
  },
  {
    id: 'biostatistics',
    name: '25. Biostatistics',
    subtopics: [
      'Central Tendency, Outliers',
      'Dispersion, SD',
      'Distributions: Normal, Skewed, Others',
      'Errors, Confidence Level & Interval',
      'Statistical Tests',
      'Graphs, Correlation, Regression',
      'Sampling, Sample Size'
    ]
  }
];

// Helper function to get all topics (chapters + subtopics)
export const getAllTopics = (): string[] => {
  const topics: string[] = [];
  COMMUNITY_MEDICINE_CHAPTERS.forEach(chapter => {
    if (chapter.subtopics.length === 0) {
      topics.push(chapter.name);
    } else {
      chapter.subtopics.forEach(subtopic => {
        topics.push(`${chapter.name} - ${subtopic}`);
      });
    }
  });
  return topics;
};

// Get total topic count
export const getTotalTopicCount = (): number => {
  return getAllTopics().length;
};

// Get subtopics for a specific chapter
export const getSubtopicsForChapter = (chapterId: string): string[] => {
  const chapter = COMMUNITY_MEDICINE_CHAPTERS.find(ch => ch.id === chapterId);
  return chapter ? chapter.subtopics : [];
};

// Get chapter name by ID
export const getChapterName = (chapterId: string): string => {
  const chapter = COMMUNITY_MEDICINE_CHAPTERS.find(ch => ch.id === chapterId);
  return chapter ? chapter.name : '';
};
