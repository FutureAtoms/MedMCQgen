'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Brain,
  BookOpen,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  FileText,
  Database,
  ChevronLeft,
  ChevronRight,
  List,
  FileSpreadsheet,
  File
} from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  QUESTION_LENGTHS,
  QUESTION_PATTERNS,
  CLINICAL_CONTEXTS,
  COMMUNITY_MEDICINE_CHAPTERS,
  getSubtopicsForChapter
} from '@/lib/constants/mcq-constants';
import type { DifficultyLevel, QuestionLength, QuestionPattern, ClinicalContext, AIProvider } from '@/lib/types/mcq.types';
import MultiQuestionGenerator from '@/components/mcq/MultiQuestionGenerator';
import { exportToCSV, exportToExcel, exportToDOCX, exportToPDF, exportToText } from '@/lib/export/exporters';

export default function Home() {
  const [topic, setTopic] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [selectedSubtopic, setSelectedSubtopic] = useState('');
  const [availableSubtopics, setAvailableSubtopics] = useState<string[]>([]);

  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Normal');
  const [questionLength, setQuestionLength] = useState<QuestionLength>('3-4 lines');
  const [pattern, setPattern] = useState<QuestionPattern>('SBA (Single Best Answer)');
  const [clinicalContext, setClinicalContext] = useState<ClinicalContext>('None');
  const [provider, setProvider] = useState<AIProvider>('openai');
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [trapQuestion, setTrapQuestion] = useState(false);

  // Available models based on provider
  const getModelsForProvider = (providerName: AIProvider): { value: string; label: string; description: string }[] => {
    switch (providerName) {
      case 'openai':
        return [
          { value: 'o3', label: '🌟 o3', description: 'NEWEST: Most powerful reasoning (June 2025)' },
          { value: 'o4-mini', label: '🌟 o4-mini', description: 'NEW: Fast reasoning, best value (2025)' },
          { value: 'gpt-4.1', label: '🌟 GPT-4.1', description: 'NEW: 1M context, best coding (2025)' },
          { value: 'gpt-4.1-mini', label: '🌟 GPT-4.1 Mini', description: 'NEW: Faster GPT-4.1' },
          { value: 'gpt-4o', label: 'GPT-4o', description: 'Best general purpose' },
          { value: 'gpt-4o-mini', label: 'GPT-4o Mini', description: 'Faster, cheaper' },
          { value: 'o1-preview', label: 'o1-preview', description: 'Deep reasoning for complex medical cases' },
          { value: 'o1-mini', label: 'o1-mini', description: 'Fast reasoning' },
          { value: 'gpt-4-turbo', label: 'GPT-4 Turbo', description: 'Previous generation' },
          { value: 'gpt-4', label: 'GPT-4', description: 'Classic GPT-4' },
        ];
      case 'claude':
        return [
          { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet', description: 'Best quality' },
          { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus', description: 'Most capable' },
          { value: 'claude-3-sonnet-20240229', label: 'Claude 3 Sonnet', description: 'Balanced' },
          { value: 'claude-3-haiku-20240307', label: 'Claude 3 Haiku', description: 'Fastest' },
        ];
      case 'grok':
        return [
          { value: 'grok-beta', label: 'Grok Beta', description: 'Latest' },
          { value: 'grok-2', label: 'Grok 2', description: 'Stable' },
        ];
      case 'glm':
        return [
          { value: 'glm-4-plus', label: 'GLM-4 Plus', description: 'Best quality' },
          { value: 'glm-4', label: 'GLM-4', description: 'Standard' },
          { value: 'glm-3-turbo', label: 'GLM-3 Turbo', description: 'Faster' },
        ];
      default:
        return [{ value: 'gpt-4o', label: 'GPT-4o', description: 'Latest' }];
    }
  };

  // Handle provider change - update available models
  const handleProviderChange = (newProvider: AIProvider) => {
    setProvider(newProvider);
    const models = getModelsForProvider(newProvider);
    setSelectedModel(models[0].value); // Set to first model of new provider
  };

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMCQ, setGeneratedMCQ] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAnswers, setShowAnswers] = useState(true);

  // Handle chapter selection - updates available subtopics
  const handleChapterChange = (chapterId: string) => {
    setSelectedChapter(chapterId);
    setSelectedSubtopic(''); // Reset subtopic when chapter changes
    const subtopics = getSubtopicsForChapter(chapterId);
    setAvailableSubtopics(subtopics);

    // Auto-fill topic if chapter is selected
    const chapter = COMMUNITY_MEDICINE_CHAPTERS.find(ch => ch.id === chapterId);
    if (chapter) {
      setTopic(chapter.name);
    }
  };

  // Handle subtopic selection
  const handleSubtopicChange = (subtopic: string) => {
    setSelectedSubtopic(subtopic);
    // Auto-fill topic with chapter + subtopic
    const chapter = COMMUNITY_MEDICINE_CHAPTERS.find(ch => ch.id === selectedChapter);
    if (chapter && subtopic) {
      setTopic(`${chapter.name} - ${subtopic}`);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedMCQ(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          params: {
            topic: topic.trim(),
            difficulty,
            questionLength,
            questionType: 'Conceptual',
            pattern,
            clinicalContext,
            trapQuestion,
            specialInstructions: specialInstructions.trim() || undefined,
          },
          provider,
          model: selectedModel,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate MCQ');
      }

      setGeneratedMCQ(data.mcq);
    } catch (err: any) {
      setError(err.message || 'An error occurred while generating the MCQ');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Brain className="h-10 w-10 text-blue-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              MCQ Generator
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            AI-Powered Medical MCQ Generation for NEET-PG, INICET, INI-SS, NEET-SS
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Badge variant="secondary">Claude</Badge>
            <Badge variant="secondary">GPT-4</Badge>
            <Badge variant="secondary">Grok</Badge>
            <Badge variant="secondary">GLM-4.6</Badge>
          </div>
        </div>

        {/* Tabs for Single vs Multi-Question */}
        <Tabs defaultValue="single" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-6">
            <TabsTrigger value="single" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Single Question
            </TabsTrigger>
            <TabsTrigger value="multi" className="flex items-center gap-2">
              <List className="h-4 w-4" />
              Multiple Questions
            </TabsTrigger>
          </TabsList>

          {/* Single Question Tab */}
          <TabsContent value="single">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Generation Form */}
              <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-yellow-500" />
                Generate MCQ
              </CardTitle>
              <CardDescription>
                Configure your question parameters and generate high-quality MCQs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Topic */}
              <div className="space-y-2">
                <Label htmlFor="topic">Topic * (or select chapter/subtopic below)</Label>
                <Input
                  id="topic"
                  placeholder="e.g., Epidemiology, Vaccines, Nutrition"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              {/* Chapter Selection */}
              <div className="space-y-2">
                <Label htmlFor="chapter">Chapter (Community Medicine)</Label>
                <Select value={selectedChapter} onValueChange={handleChapterChange}>
                  <SelectTrigger id="chapter">
                    <SelectValue placeholder="Select a chapter..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {COMMUNITY_MEDICINE_CHAPTERS.map((chapter) => (
                      <SelectItem key={chapter.id} value={chapter.id}>
                        {chapter.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Subtopic Selection - only show if chapter is selected */}
              {selectedChapter && availableSubtopics.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="subtopic">Subtopic</Label>
                  <Select value={selectedSubtopic} onValueChange={handleSubtopicChange}>
                    <SelectTrigger id="subtopic">
                      <SelectValue placeholder="Select a subtopic..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {availableSubtopics.map((subtopic, idx) => (
                        <SelectItem key={idx} value={subtopic}>
                          {subtopic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* AI Provider */}
              <div className="space-y-2">
                <Label htmlFor="provider">AI Provider</Label>
                <Select value={provider} onValueChange={handleProviderChange}>
                  <SelectTrigger id="provider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="claude">Claude (Anthropic)</SelectItem>
                    <SelectItem value="openai">GPT-4 (OpenAI)</SelectItem>
                    <SelectItem value="grok">Grok (xAI)</SelectItem>
                    <SelectItem value="glm">GLM-4.6 (Zhipu AI)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Model Selection */}
              <div className="space-y-2">
                <Label htmlFor="model">
                  Model
                  <span className="text-xs text-gray-500 ml-2">
                    ({getModelsForProvider(provider).find(m => m.value === selectedModel)?.description || 'Select model'})
                  </span>
                </Label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger id="model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getModelsForProvider(provider).map((model) => (
                      <SelectItem key={model.value} value={model.value}>
                        <div className="flex flex-col">
                          <span className="font-medium">{model.label}</span>
                          <span className="text-xs text-gray-500">{model.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Difficulty */}
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty Level</Label>
                <Select value={difficulty} onValueChange={(value) => setDifficulty(value as DifficultyLevel)}>
                  <SelectTrigger id="difficulty">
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

              {/* Question Length */}
              <div className="space-y-2">
                <Label htmlFor="length">Question Length</Label>
                <Select value={questionLength} onValueChange={(value) => setQuestionLength(value as QuestionLength)}>
                  <SelectTrigger id="length">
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

              {/* Pattern */}
              <div className="space-y-2">
                <Label htmlFor="pattern">Question Pattern</Label>
                <Select value={pattern} onValueChange={(value) => setPattern(value as QuestionPattern)}>
                  <SelectTrigger id="pattern">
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

              {/* Clinical Context */}
              <div className="space-y-2">
                <Label htmlFor="context">Clinical Context</Label>
                <Select value={clinicalContext} onValueChange={(value) => setClinicalContext(value as ClinicalContext)}>
                  <SelectTrigger id="context">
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

              {/* Special Instructions */}
              <div className="space-y-2">
                <Label htmlFor="instructions">Special Instructions (Optional)</Label>
                <Textarea
                  id="instructions"
                  placeholder="e.g., Focus on recent guidelines, include calculations, etc."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Trap Question */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="trap"
                  checked={trapQuestion}
                  onChange={(e) => setTrapQuestion(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="trap" className="cursor-pointer">
                  Include trap element (tests common misconceptions)
                </Label>
              </div>

              {/* Error Alert */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !topic.trim()}
                className="w-full"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate MCQ
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Generated MCQ Display */}
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-green-600" />
                  Generated MCQ
                </CardTitle>
                {generatedMCQ && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAnswers(!showAnswers)}
                    >
                      {showAnswers ? 'Hide Answers' : 'Show Answers'}
                    </Button>
                    <Badge variant="outline">{generatedMCQ.aiProvider}</Badge>
                  </div>
                )}
              </div>
              {generatedMCQ && (
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-sm text-gray-600 mr-2">Export:</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportToCSV([generatedMCQ])}
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-1" />
                    CSV
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportToExcel([generatedMCQ])}
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-1" />
                    Excel
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportToDOCX([generatedMCQ], showAnswers)}
                  >
                    <File className="h-4 w-4 mr-1" />
                    DOCX
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportToPDF([generatedMCQ], showAnswers)}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    PDF
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportToText([generatedMCQ], showAnswers)}
                  >
                    <FileText className="h-4 w-4 mr-1" />
                    Text
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {!generatedMCQ && !isGenerating && (
                <div className="text-center py-12 text-gray-400">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Generated MCQ will appear here</p>
                </div>
              )}

              {isGenerating && (
                <div className="text-center py-12">
                  <Loader2 className="h-12 w-12 mx-auto mb-4 animate-spin text-blue-600" />
                  <p className="text-gray-600">Generating your MCQ...</p>
                  <p className="text-sm text-gray-400 mt-2">This may take 5-10 seconds</p>
                </div>
              )}

              {generatedMCQ && (
                <div className="space-y-4">
                  {/* Header */}
                  <div className="border-b pb-3">
                    <h3 className="font-semibold text-lg">{generatedMCQ.topic}</h3>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge>{generatedMCQ.difficulty}</Badge>
                      {generatedMCQ.hashtags.slice(0, 3).map((tag: string, idx: number) => (
                        <Badge key={idx} variant="secondary">#{tag}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Question */}
                  <div>
                    <p className="font-medium text-gray-900 leading-relaxed">
                      {generatedMCQ.question}
                    </p>
                  </div>

                  {/* Options */}
                  <div className="space-y-2">
                    {generatedMCQ.options.map((option: any) => (
                      <div
                        key={option.letter}
                        className={`p-3 rounded-lg border ${
                          showAnswers && option.letter === generatedMCQ.correctAnswer
                            ? 'bg-green-50 border-green-300'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <span className="font-semibold">{option.letter})</span> {option.text}
                      </div>
                    ))}
                  </div>

                  {/* Answer Section */}
                  {showAnswers && (
                    <div className="space-y-4 border-t pt-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                          <span className="font-semibold">Correct Answer: {generatedMCQ.correctAnswer}</span>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Explanation:</h4>
                        <p className="text-gray-700 leading-relaxed">{generatedMCQ.explanation}</p>
                      </div>

                      {generatedMCQ.incorrectOptions?.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Incorrect Options Explanation:</h4>
                          <div className="space-y-2">
                            {generatedMCQ.incorrectOptions.map((opt: any, idx: number) => (
                              <div key={idx} className="pl-4 border-l-2 border-red-200">
                                <span className="font-medium text-red-600">Option {opt.letter}:</span>
                                <span className="text-gray-700 ml-2">{opt.reason}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {generatedMCQ.takeHomeMessage.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Take Home Message:</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {generatedMCQ.takeHomeMessage.map((msg: string, idx: number) => (
                              <li key={idx} className="text-gray-700">{msg}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {generatedMCQ.references.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">References:</h4>
                          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
                            {generatedMCQ.references.map((ref: string, idx: number) => (
                              <li key={idx}>{ref}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Brain className="h-4 w-4 text-blue-600" />
                Multi-AI Support
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Choose from Claude, GPT-4, Grok, or GLM-4.6 for optimal quality
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Database className="h-4 w-4 text-green-600" />
                Local Storage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Save questions locally with IndexedDB for offline access
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Download className="h-4 w-4 text-purple-600" />
                Export Options
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Export to CSV, Excel, PDF, or Text format
              </p>
            </CardContent>
          </Card>
        </div>
          </TabsContent>

          {/* Multiple Questions Tab */}
          <TabsContent value="multi">
            <MultiQuestionGenerator />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>Built with Next.js, React, TypeScript, and AI</p>
          <p className="mt-1">Add your API keys in .env.local to get started</p>
        </div>
      </div>
    </div>
  );
}
