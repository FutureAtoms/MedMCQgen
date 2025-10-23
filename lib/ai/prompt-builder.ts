import { MCQGenerationParams } from '../types/mcq.types';

/**
 * Builds a comprehensive prompt for MCQ generation based on parameters
 */
export function buildMCQPrompt(params: MCQGenerationParams): string {
  const {
    topic,
    difficulty,
    questionLength,
    questionType,
    pattern,
    clinicalContext,
    trapQuestion,
    nature,
    specialInstructions,
    chapter,
    subtopic,
    examType = 'NEET-PG'
  } = params;

  let prompt = `You are an expert medical educator specializing in Indian medical entrance examinations (${examType}).

Generate a high-quality multiple-choice question (MCQ) with the following specifications:

**TOPIC:** ${topic}
**DIFFICULTY LEVEL:** ${difficulty}
**QUESTION LENGTH:** ${questionLength}
**QUESTION TYPE:** ${questionType}
**PATTERN:** ${pattern}`;

  if (chapter) {
    prompt += `\n**CHAPTER:** ${chapter}`;
  }

  if (subtopic) {
    prompt += `\n**SUBTOPIC:** ${subtopic}`;
  }

  if (clinicalContext && clinicalContext !== 'None') {
    prompt += `\n**CLINICAL CONTEXT:** ${clinicalContext}`;
  }

  if (nature && nature.length > 0) {
    prompt += `\n**NATURE:** ${nature.join(', ')}`;
  }

  if (trapQuestion) {
    prompt += `\n**TRAP QUESTION:** Yes - Include a plausible distractor that tests common misconceptions`;
  }

  if (specialInstructions) {
    prompt += `\n\n**SPECIAL INSTRUCTIONS:**\n${specialInstructions}`;
  }

  prompt += `

**OUTPUT FORMAT (MUST FOLLOW EXACTLY):**

Topic name: [Topic]

Difficulty level: ${difficulty}

Hashtags: [3-5 relevant hashtags with # prefix]


Question [number]: [Question text, strictly ${questionLength}]

Options:

A) [Option A]

B) [Option B]

C) [Option C]

D) [Option D]


Correct answer: [Letter only: A, B, C, or D]


Explanation: [Detailed explanation of why the correct answer is correct, including key concepts and guidelines]


References: [1-2 references]


Incorrect options:

Option A: [Explain why this option is incorrect]

Option C: [Explain why this option is incorrect]

Option D: [Explain why this option is incorrect]


Take Home Message:

• [Key point 1]

• [Key point 2]

• [Key point 3]
`;

  if (trapQuestion) {
    prompt += `
Trap Element: [Explain the common misconception or trap in this question]
`;
  }

  prompt += `

**IMPORTANT GUIDELINES:**
1. Ensure the question is at ${difficulty} difficulty level
2. Question length must NOT exceed ${questionLength}
3. Use "Question 6:" format (with number and colon)
4. Add extra blank lines between sections as shown in the format
5. All options should be plausible and of similar length
6. Hashtags must include # prefix (e.g., #Factual #RecentNEETPG #FMGE)
7. The explanation should reference current medical guidelines (WHO, ICMR, MOHFW)
8. Include recent data and statistics where relevant (India-specific)
9. The correct answer should be unambiguous
10. Incorrect options: Explain ONLY the incorrect options (A, C, D if B is correct)
11. Take home message: Exactly 3 bullet points starting with •
12. References: List as single line or numbered list
13. Format exactly as shown above with proper spacing`;

  if (examType === 'NEET-PG' || examType === 'INICET') {
    prompt += `
11. Follow NEET-PG/INICET pattern: single best answer, no negative marking consideration
12. Test application of knowledge, not just recall`;
  }

  if (questionType === 'Conceptual') {
    prompt += `
13. Focus on understanding and application rather than rote memorization
14. Test clinical reasoning and decision-making`;
  }

  return prompt;
}

/**
 * Validates the generated MCQ response format
 */
export function validateMCQResponse(response: string): boolean {
  // Required sections - these MUST be present
  const criticalSections = [
    'Topic name:',
    'Difficulty level:',
    'Question',  // More lenient - just check "Question" exists
    'A)',
    'B)',
    'C)',
    'D)',
    'Correct answer:',
  ];

  // Optional sections - nice to have but not required
  const optionalSections = [
    'Hashtags:',
    'Explanation:',
    'References:',
    'Incorrect options:',
    'Take Home Message:'
  ];

  // Check all critical sections are present
  const hasCriticalSections = criticalSections.every(section => response.includes(section));

  // Check at least 3 out of 5 optional sections are present
  const optionalCount = optionalSections.filter(section => response.includes(section)).length;
  const hasOptionalSections = optionalCount >= 3;

  return hasCriticalSections && hasOptionalSections;
}
