import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { AIProvider } from '../types/mcq.types';

/**
 * AI Provider Configuration
 */
export interface AIProviderConfig {
  apiKey: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
}

/**
 * Generate MCQ using Claude (Anthropic)
 */
export async function generateWithClaude(
  prompt: string,
  config: AIProviderConfig
): Promise<string> {
  const anthropic = new Anthropic({
    apiKey: config.apiKey,
  });

  const message = await anthropic.messages.create({
    model: config.model || 'claude-3-5-sonnet-20241022',
    max_tokens: config.maxTokens || 4096,
    temperature: config.temperature || 0.7,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type === 'text') {
    return content.text;
  }

  throw new Error('Unexpected response format from Claude');
}

/**
 * Generate MCQ using OpenAI (ChatGPT)
 */
export async function generateWithOpenAI(
  prompt: string,
  config: AIProviderConfig
): Promise<string> {
  const openai = new OpenAI({
    apiKey: config.apiKey,
  });

  const completion = await openai.chat.completions.create({
    model: config.model || 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are an expert medical educator specializing in creating high-quality MCQs for Indian medical entrance examinations.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    max_tokens: config.maxTokens || 4096,
    temperature: config.temperature || 0.7,
  });

  const content = completion.choices[0]?.message?.content;
  if (content) {
    return content;
  }

  throw new Error('Unexpected response format from OpenAI');
}

/**
 * Generate MCQ using Grok (xAI)
 */
export async function generateWithGrok(
  prompt: string,
  config: AIProviderConfig
): Promise<string> {
  // Grok API is compatible with OpenAI's API format
  const openai = new OpenAI({
    apiKey: config.apiKey,
    baseURL: 'https://api.x.ai/v1',
  });

  const completion = await openai.chat.completions.create({
    model: config.model || 'grok-beta',
    messages: [
      {
        role: 'system',
        content: 'You are an expert medical educator specializing in creating high-quality MCQs for Indian medical entrance examinations.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    max_tokens: config.maxTokens || 4096,
    temperature: config.temperature || 0.7,
  });

  const content = completion.choices[0]?.message?.content;
  if (content) {
    return content;
  }

  throw new Error('Unexpected response format from Grok');
}

/**
 * Generate MCQ using GLM-4.6 (Zhipu AI)
 */
export async function generateWithGLM(
  prompt: string,
  config: AIProviderConfig
): Promise<string> {
  // GLM API endpoint
  const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model || 'glm-4-plus',
      messages: [
        {
          role: 'system',
          content: 'You are an expert medical educator specializing in creating high-quality MCQs for Indian medical entrance examinations.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: config.maxTokens || 4096,
      temperature: config.temperature || 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`GLM API error: ${response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (content) {
    return content;
  }

  throw new Error('Unexpected response format from GLM');
}

/**
 * Main function to generate MCQ using selected provider
 */
export async function generateMCQ(
  prompt: string,
  provider: AIProvider,
  apiKey: string,
  model?: string
): Promise<string> {
  const config: AIProviderConfig = {
    apiKey,
    model: model || getDefaultModel(provider),
    maxTokens: 4096,
    temperature: 0.7,
  };

  switch (provider) {
    case 'claude':
      return generateWithClaude(prompt, config);
    case 'openai':
      return generateWithOpenAI(prompt, config);
    case 'grok':
      return generateWithGrok(prompt, config);
    case 'glm':
      return generateWithGLM(prompt, config);
    default:
      throw new Error(`Unsupported AI provider: ${provider}`);
  }
}

/**
 * Get default model for each provider
 */
export function getDefaultModel(provider: AIProvider): string {
  switch (provider) {
    case 'claude':
      return 'claude-3-5-sonnet-20241022';
    case 'openai':
      return 'gpt-4o';
    case 'grok':
      return 'grok-beta';
    case 'glm':
      return 'glm-4-plus';
    default:
      return 'claude-3-5-sonnet-20241022';
  }
}

/**
 * Get available models for each provider
 */
export function getAvailableModels(provider: AIProvider): string[] {
  switch (provider) {
    case 'claude':
      return [
        'claude-3-5-sonnet-20241022',
        'claude-3-opus-20240229',
        'claude-3-sonnet-20240229',
        'claude-3-haiku-20240307',
      ];
    case 'openai':
      return [
        'o3',                  // 🌟 NEWEST: Most powerful reasoning model (June 2025)
        'o4-mini',             // 🌟 NEW: Fast reasoning model (2025)
        'gpt-4.1',             // 🌟 NEW: Latest GPT-4.1 (1M context, best coding)
        'gpt-4.1-mini',        // 🌟 NEW: Faster GPT-4.1
        'gpt-4o',              // Latest GPT-4o (general purpose)
        'gpt-4o-mini',         // Faster, cheaper GPT-4o
        'o1-preview',          // Reasoning model (complex medical cases)
        'o1-mini',             // Reasoning model (faster)
        'gpt-4-turbo',         // Previous generation
        'gpt-4',               // Classic GPT-4
      ];
    case 'grok':
      return ['grok-beta', 'grok-2'];
    case 'glm':
      return ['glm-4-plus', 'glm-4', 'glm-3-turbo'];
    default:
      return [];
  }
}
