'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Loader2,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  FileText,
  FileSpreadsheet,
  File,
  Download
} from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  QUESTION_LENGTHS,
  QUESTION_PATTERNS,
  CLINICAL_CONTEXTS,
  COMMUNITY_MEDICINE_CHAPTERS,
  getSubtopicsForChapter
} from '@/lib/constants/mcq-constants';
import type {
  DifficultyLevel,
  QuestionLength,
  QuestionPattern,
  ClinicalContext,
  AIProvider,
  GeneratedMCQ
} from '@/lib/types/mcq.types';
import { exportToCSV, exportToExcel, exportToDOCX, exportToPDF, exportToText } from '@/lib/export/exporters';

interface QuestionConfig {
  id: number;
  topic: string;
  chapter: string;
  subtopic: string;
  difficulty: DifficultyLevel;
  questionLength: QuestionLength;
  pattern: QuestionPattern;
  clinicalContext: ClinicalContext;
  trapQuestion: boolean;
  specialInstructions: string;
}

export default function MultiQuestionGenerator() {
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [step, setStep] = useState<'setup' | 'configure' | 'generate'>('setup');
  const [provider, setProvider] = useState<AIProvider>('openai');
  const [selectedModel, setSelectedModel] = useState('gpt-4o');

  const [questions, setQuestions] = useState<QuestionConfig[]>([]);
  const [generatedMCQs, setGeneratedMCQs] = useState<GeneratedMCQ[]>([]);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<number>>(new Set([0]));

  const [isGenerating, setIsGenerating] = useState(false);
  const [currentGenerating, setCurrentGenerating] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);

  // Initialize questions when number is set
  const handleSetupComplete = () => {
    const newQuestions: QuestionConfig[] = Array.from({ length: numQuestions }, (_, i) => ({
      id: i,
      topic: '',
      chapter: '',
      subtopic: '',
      difficulty: 'Normal',
      questionLength: '3-4 lines',
      pattern: 'SBA (Single Best Answer)',
      clinicalContext: 'None',
      trapQuestion: false,
      specialInstructions: '',
    }));
    setQuestions(newQuestions);
    setStep('configure');
    setExpandedQuestions(new Set([0])); // Expand first question
  };

  // Update a specific question
  const updateQuestion = (index: number, updates: Partial<QuestionConfig>) => {
    setQuestions(prev => prev.map((q, i) => i === index ? { ...q, ...updates } : q));
  };

  // Handle chapter selection for a question
  const handleChapterChange = (index: number, chapterId: string) => {
    const chapter = COMMUNITY_MEDICINE_CHAPTERS.find(ch => ch.id === chapterId);
    if (chapter) {
      updateQuestion(index, {
        chapter: chapter.name,
        subtopic: '',
        topic: chapter.name
      });
    }
  };

  // Handle subtopic selection for a question
  const handleSubtopicChange = (index: number, subtopic: string) => {
    const question = questions[index];
    updateQuestion(index, {
      subtopic,
      topic: question.chapter ? `${question.chapter} - ${subtopic}` : subtopic
    });
  };

  // Toggle question expansion
  const toggleQuestion = (index: number) => {
    setExpandedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  // Generate all questions
  const handleGenerateAll = async () => {
    // Validate all questions have topics
    const invalidQuestions = questions.filter(q => !q.topic.trim());
    if (invalidQuestions.length > 0) {
      setError(`Please provide topics for all questions`);
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedMCQs([]);
    setStep('generate');

    const results: GeneratedMCQ[] = [];

    for (let i = 0; i < questions.length; i++) {
      setCurrentGenerating(i);
      const question = questions[i];

      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            params: {
              topic: question.topic.trim(),
              difficulty: question.difficulty,
              questionLength: question.questionLength,
              questionType: 'Conceptual',
              pattern: question.pattern,
              clinicalContext: question.clinicalContext,
              trapQuestion: question.trapQuestion,
              specialInstructions: question.specialInstructions.trim() || undefined,
              chapter: question.chapter || undefined,
              subtopic: question.subtopic || undefined,
            },
            provider,
            model: selectedModel,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || `Failed to generate question ${i + 1}`);
        }

        results.push(data.mcq);
        setGeneratedMCQs([...results]);

        // Delay between requests to avoid rate limiting
        if (i < questions.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      } catch (err: any) {
        setError(`Error generating question ${i + 1}: ${err.message}`);
        setIsGenerating(false);
        setCurrentGenerating(-1);
        return;
      }
    }

    setIsGenerating(false);
    setCurrentGenerating(-1);
  };

  // Reset everything
  const handleReset = () => {
    setStep('setup');
    setQuestions([]);
    setGeneratedMCQs([]);
    setExpandedQuestions(new Set([0]));
    setError(null);
  };

  // Available models based on provider
  const getModelsForProvider = (providerName: AIProvider) => {
    switch (providerName) {
      case 'openai':
        return ['gpt-4o', 'gpt-4o-mini', 'o1-preview', 'o1-mini', 'gpt-4-turbo'];
      case 'claude':
        return ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229'];
      default:
        return ['gpt-4o'];
    }
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Setup */}
      {step === 'setup' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-yellow-500" />
              Multi-Question Generator
            </CardTitle>
            <CardDescription>
              Generate multiple MCQs with individual configurations for each question
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="numQuestions">How many questions do you want to generate?</Label>
              <Input
                id="numQuestions"
                type="number"
                min="1"
                max="20"
                value={numQuestions}
                onChange={(e) => setNumQuestions(Math.min(20, Math.max(1, parseInt(e.target.value) || 1)))}
                className="w-32"
              />
              <p className="text-sm text-gray-500">Maximum 20 questions per batch</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="provider">AI Provider</Label>
                <Select value={provider} onValueChange={(value) => setProvider(value as AIProvider)}>
                  <SelectTrigger id="provider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">GPT-4 (OpenAI)</SelectItem>
                    <SelectItem value="claude">Claude (Anthropic)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger id="model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getModelsForProvider(provider).map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={handleSetupComplete} className="w-full" size="lg">
              <Plus className="mr-2 h-4 w-4" />
              Configure {numQuestions} Questions
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Configure */}
      {step === 'configure' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Configure {numQuestions} Questions</h2>
            <Button variant="outline" onClick={handleReset}>
              Start Over
            </Button>
          </div>

          {questions.map((question, index) => (
            <Card key={question.id} className={expandedQuestions.has(index) ? 'border-blue-500' : ''}>
              <CardHeader className="cursor-pointer" onClick={() => toggleQuestion(index)}>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Badge variant="outline">Q{index + 1}</Badge>
                    <span className="text-sm font-normal">
                      {question.topic || 'Not configured yet'}
                    </span>
                  </CardTitle>
                  {expandedQuestions.has(index) ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </div>
              </CardHeader>

              {expandedQuestions.has(index) && (
                <CardContent className="space-y-4">
                  {/* Topic */}
                  <div className="space-y-2">
                    <Label>Topic *</Label>
                    <Input
                      placeholder="e.g., Epidemiology"
                      value={question.topic}
                      onChange={(e) => updateQuestion(index, { topic: e.target.value })}
                    />
                  </div>

                  {/* Chapter */}
                  <div className="space-y-2">
                    <Label>Chapter (Optional)</Label>
                    <Select
                      value={question.chapter}
                      onValueChange={(value) => handleChapterChange(index, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select chapter..." />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {COMMUNITY_MEDICINE_CHAPTERS.map((ch) => (
                          <SelectItem key={ch.id} value={ch.id}>
                            {ch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Subtopic - show if chapter selected */}
                  {question.chapter && (
                    <div className="space-y-2">
                      <Label>Subtopic</Label>
                      <Select
                        value={question.subtopic}
                        onValueChange={(value) => handleSubtopicChange(index, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select subtopic..." />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px]">
                          {getSubtopicsForChapter(
                            COMMUNITY_MEDICINE_CHAPTERS.find(ch => ch.name === question.chapter)?.id || ''
                          ).map((subtopic, idx) => (
                            <SelectItem key={idx} value={subtopic}>
                              {subtopic}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Difficulty & Length */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Difficulty</Label>
                      <Select
                        value={question.difficulty}
                        onValueChange={(value) => updateQuestion(index, { difficulty: value as DifficultyLevel })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DIFFICULTY_LEVELS.map((level) => (
                            <SelectItem key={level} value={level}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Length</Label>
                      <Select
                        value={question.questionLength}
                        onValueChange={(value) => updateQuestion(index, { questionLength: value as QuestionLength })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {QUESTION_LENGTHS.map((length) => (
                            <SelectItem key={length} value={length}>
                              {length}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Pattern & Context */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Pattern</Label>
                      <Select
                        value={question.pattern}
                        onValueChange={(value) => updateQuestion(index, { pattern: value as QuestionPattern })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {QUESTION_PATTERNS.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Clinical Context</Label>
                      <Select
                        value={question.clinicalContext}
                        onValueChange={(value) => updateQuestion(index, { clinicalContext: value as ClinicalContext })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CLINICAL_CONTEXTS.slice(0, 10).map((ctx) => (
                            <SelectItem key={ctx} value={ctx}>
                              {ctx}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Special Instructions */}
                  <div className="space-y-2">
                    <Label>Special Instructions (Optional)</Label>
                    <Textarea
                      placeholder="e.g., Focus on recent guidelines..."
                      value={question.specialInstructions}
                      onChange={(e) => updateQuestion(index, { specialInstructions: e.target.value })}
                      rows={2}
                    />
                  </div>

                  {/* Trap Question */}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`trap-${index}`}
                      checked={question.trapQuestion}
                      onChange={(e) => updateQuestion(index, { trapQuestion: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <Label htmlFor={`trap-${index}`} className="cursor-pointer">
                      Include trap element
                    </Label>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button onClick={handleGenerateAll} className="w-full" size="lg" disabled={isGenerating}>
            <Sparkles className="mr-2 h-4 w-4" />
            Generate All {numQuestions} Questions
          </Button>
        </div>
      )}

      {/* Step 3: Generate & Display */}
      {step === 'generate' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Generated Questions</h2>
            <Button variant="outline" onClick={handleReset}>
              Generate More
            </Button>
          </div>

          {/* Progress */}
          {isGenerating && (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Generating questions...</span>
                    <span>{currentGenerating + 1} / {numQuestions}</span>
                  </div>
                  <Progress value={((currentGenerating + 1) / numQuestions) * 100} />
                  <p className="text-sm text-gray-500 text-center">
                    Currently generating: Question {currentGenerating + 1}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Generated MCQs */}
          {generatedMCQs.map((mcq, index) => (
            <Card key={index} className="border-green-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    Question {index + 1}: {mcq.topic}
                  </CardTitle>
                  <Badge>{mcq.difficulty}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Question */}
                  <div>
                    <p className="font-medium text-gray-900 leading-relaxed">
                      {mcq.question}
                    </p>
                  </div>

                  {/* Options */}
                  <div className="space-y-2">
                    {mcq.options.map((option) => (
                      <div
                        key={option.letter}
                        className={`p-3 rounded-lg border ${
                          option.letter === mcq.correctAnswer
                            ? 'bg-green-50 border-green-300'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <span className="font-semibold">{option.letter})</span> {option.text}
                      </div>
                    ))}
                  </div>

                  {/* Answer & Explanation */}
                  <div className="border-t pt-4 space-y-3">
                    <div>
                      <span className="font-semibold text-green-600">
                        Correct Answer: {mcq.correctAnswer}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-1">Explanation:</h4>
                      <p className="text-gray-700">{mcq.explanation}</p>
                    </div>

                    {mcq.incorrectOptions?.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-1">Incorrect Options Explanation:</h4>
                        <div className="space-y-2">
                          {mcq.incorrectOptions.map((opt: any, idx: number) => (
                            <div key={idx} className="pl-4 border-l-2 border-red-200">
                              <span className="font-medium text-red-600">Option {opt.letter}:</span>
                              <span className="text-gray-700 ml-2">{opt.reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {mcq.takeHomeMessage.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-1">Take Home Message:</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {mcq.takeHomeMessage.map((msg, idx) => (
                            <li key={idx} className="text-gray-700">{msg}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {generatedMCQs.length > 0 && !isGenerating && (
            <>
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Successfully generated {generatedMCQs.length} questions!
                </AlertDescription>
              </Alert>

              {/* Export Buttons */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Export All Questions</CardTitle>
                  <CardDescription>
                    Download all {generatedMCQs.length} questions in your preferred format
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      onClick={() => exportToCSV(generatedMCQs)}
                    >
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Export CSV
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => exportToExcel(generatedMCQs)}
                    >
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Export Excel
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => exportToDOCX(generatedMCQs, true)}
                    >
                      <File className="h-4 w-4 mr-2" />
                      Export DOCX
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => exportToPDF(generatedMCQs, true)}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export PDF
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => exportToText(generatedMCQs, true)}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Export Text
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}
