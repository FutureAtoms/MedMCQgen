import { GeneratedMCQ, MCQOption, AIProvider } from '../types/mcq.types';

/**
 * Parse the AI-generated MCQ text into structured data
 */
export function parseMCQResponse(
  responseText: string,
  provider: AIProvider
): Omit<GeneratedMCQ, 'id' | 'generatedAt' | 'aiProvider'> {
  // Extract topic
  const topicMatch = responseText.match(/Topic name:\s*(.+?)(?:\n|$)/i);
  const topic = topicMatch ? topicMatch[1].trim() : 'Unknown Topic';

  // Extract difficulty
  const difficultyMatch = responseText.match(/Difficulty level:\s*(.+?)(?:\n|$)/i);
  const difficulty = difficultyMatch ? difficultyMatch[1].trim() : 'Normal';

  // Extract hashtags
  const hashtagsMatch = responseText.match(/Hashtags:\s*(.+?)(?:\n|$)/i);
  const hashtagsText = hashtagsMatch ? hashtagsMatch[1].trim() : '';
  const hashtags = hashtagsText
    .split(/[,\s]+/)
    .map(tag => tag.trim())
    .filter(tag => tag.length > 0)
    .map(tag => tag.startsWith('#') ? tag : `#${tag}`); // Ensure # prefix

  // Extract question (handles both "Question:" and "Question 6:" formats)
  const questionMatch = responseText.match(/Question\s*(?:\d+)?:?\s*(.+?)(?=\n\s*Options?:|$)/is);
  const question = questionMatch ? questionMatch[1].trim() : '';

  // Extract options - find ALL lines that contain A), B), C), or D)
  const options: MCQOption[] = [];

  // Split by newlines and find option lines
  const lines = responseText.split('\n');
  for (const line of lines) {
    // Allow optional whitespace at the start
    const optionMatch = line.trim().match(/^([A-D])\)\s*(.+)$/);
    if (optionMatch) {
      options.push({
        letter: optionMatch[1] as 'A' | 'B' | 'C' | 'D',
        text: optionMatch[2].trim(),
      });
    }
  }

  // Debug logging
  if (options.length < 4) {
    console.error('Failed to extract all options. Found:', options.length);
    console.error('Question extracted:', question ? 'YES' : 'NO');
    console.error('Sample lines around Options:');
    const optionsIndex = responseText.indexOf('Options:');
    if (optionsIndex >= 0) {
      const sample = responseText.substring(optionsIndex, optionsIndex + 300);
      console.error(sample);
    }
  }

  // Extract correct answer
  const correctAnswerMatch = responseText.match(/Correct answer:\s*([A-D])/i);
  const correctAnswer = correctAnswerMatch ? correctAnswerMatch[1] as 'A' | 'B' | 'C' | 'D' : 'A';

  // Extract explanation
  const explanationMatch = responseText.match(/Explanation:\s*(.+?)(?=\n\s*References?:|$)/is);
  const explanation = explanationMatch ? explanationMatch[1].trim() : '';

  // Extract references
  const referencesMatch = responseText.match(/References?:\s*(.+?)(?=\n\s*Incorrect options?:|$)/is);
  const references: string[] = [];

  if (referencesMatch) {
    const refLines = referencesMatch[1].split('\n');
    for (const line of refLines) {
      const cleaned = line.replace(/^\d+\.\s*/, '').trim();
      if (cleaned && cleaned.length > 3) {
        references.push(cleaned);
      }
    }
  }

  // Extract incorrect options explanations
  const incorrectOptionsMatch = responseText.match(/Incorrect options?:\s*(.+?)(?=\n\s*Take Home Message:|$)/is);
  const incorrectOptions: { letter: 'A' | 'B' | 'C' | 'D'; reason: string }[] = [];

  if (incorrectOptionsMatch) {
    const incorrectMatches = incorrectOptionsMatch[1].matchAll(/Option\s*([A-D]):\s*(.+?)(?=\nOption\s*[A-D]:|$)/gs);
    for (const match of incorrectMatches) {
      incorrectOptions.push({
        letter: match[1] as 'A' | 'B' | 'C' | 'D',
        reason: match[2].trim(),
      });
    }
  }

  // Extract take home message
  const takeHomeMatch = responseText.match(/Take Home Message:\s*(.+?)(?=\n\s*Trap Element:|$)/is);
  const takeHomeMessage: string[] = [];

  if (takeHomeMatch) {
    const lines = takeHomeMatch[1].split('\n');
    for (const line of lines) {
      const cleaned = line.replace(/^[•\-*]\s*/, '').trim();
      if (cleaned && cleaned.length > 3) {
        takeHomeMessage.push(cleaned);
      }
    }
  }

  // Extract trap element (if present)
  const trapMatch = responseText.match(/Trap Element:\s*(.+?)(?:\n|$)/is);
  const trapElement = trapMatch ? trapMatch[1].trim() : undefined;

  // Extract chapter and subtopic if present
  const chapterMatch = responseText.match(/\*\*CHAPTER:\*\*\s*(.+?)(?:\n|$)/i);
  const chapter = chapterMatch ? chapterMatch[1].trim() : undefined;

  const subtopicMatch = responseText.match(/\*\*SUBTOPIC:\*\*\s*(.+?)(?:\n|$)/i);
  const subtopic = subtopicMatch ? subtopicMatch[1].trim() : undefined;

  return {
    topic,
    difficulty: difficulty as any,
    hashtags,
    question,
    options,
    correctAnswer,
    explanation,
    references: references.slice(0, 2), // Max 2 references
    incorrectOptions,
    takeHomeMessage: takeHomeMessage.slice(0, 3), // Max 3 points
    trapElement,
    chapter,
    subtopic,
  };
}

/**
 * Create a complete GeneratedMCQ object with metadata
 */
export function createGeneratedMCQ(
  parsedData: Omit<GeneratedMCQ, 'id' | 'generatedAt' | 'aiProvider'>,
  provider: AIProvider
): GeneratedMCQ {
  return {
    ...parsedData,
    id: `mcq_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    generatedAt: new Date(),
    aiProvider: provider,
  };
}

/**
 * Format MCQ for display
 */
export function formatMCQForDisplay(mcq: GeneratedMCQ, showAnswers: boolean = true): string {
  let output = `Topic name: ${mcq.topic}\n`;
  output += `Difficulty level: ${mcq.difficulty}\n`;
  output += `Hashtags: ${mcq.hashtags.join(', ')}\n\n`;

  output += `Question: ${mcq.question}\n\n`;

  output += `Options:\n`;
  mcq.options.forEach(opt => {
    output += `${opt.letter}) ${opt.text}\n`;
  });

  if (showAnswers) {
    output += `\nCorrect answer: ${mcq.correctAnswer}\n\n`;
    output += `Explanation: ${mcq.explanation}\n\n`;

    if (mcq.references.length > 0) {
      output += `References:\n`;
      mcq.references.forEach((ref, idx) => {
        output += `${idx + 1}. ${ref}\n`;
      });
      output += '\n';
    }

    if (mcq.incorrectOptions.length > 0) {
      output += `Incorrect options:\n`;
      mcq.incorrectOptions.forEach(opt => {
        output += `Option ${opt.letter}: ${opt.reason}\n`;
      });
      output += '\n';
    }

    if (mcq.takeHomeMessage.length > 0) {
      output += `Take Home Message:\n`;
      mcq.takeHomeMessage.forEach(msg => {
        output += `• ${msg}\n`;
      });
      output += '\n';
    }

    if (mcq.trapElement) {
      output += `Trap Element: ${mcq.trapElement}\n`;
    }
  }

  return output;
}
