import { NextRequest, NextResponse } from 'next/server';
import { buildMCQPrompt, validateMCQResponse } from '@/lib/ai/prompt-builder';
import { generateMCQ } from '@/lib/ai/providers';
import { parseMCQResponse, createGeneratedMCQ } from '@/lib/ai/parser';
import { MCQGenerationParams, AIProvider } from '@/lib/types/mcq.types';

export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds max

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { params, provider = 'claude', model } = body as {
      params: MCQGenerationParams;
      provider: AIProvider;
      model?: string;
    };

    // Validate required parameters
    if (!params || !params.topic) {
      return NextResponse.json(
        { error: 'Missing required parameters: topic' },
        { status: 400 }
      );
    }

    // Get API key from environment
    const apiKey = getAPIKey(provider);
    if (!apiKey) {
      return NextResponse.json(
        { error: `API key not configured for provider: ${provider}` },
        { status: 500 }
      );
    }

    // Check if provider is enabled
    if (!isProviderEnabled(provider)) {
      return NextResponse.json(
        { error: `Provider ${provider} is not enabled` },
        { status: 400 }
      );
    }

    // Build prompt
    const prompt = buildMCQPrompt(params);

    // Generate MCQ
    const startTime = Date.now();
    const response = await generateMCQ(prompt, provider, apiKey, model);
    const generationTime = Date.now() - startTime;

    // Validate response format
    const isValid = validateMCQResponse(response);
    if (!isValid) {
      console.warn('MCQ response may be incomplete, attempting to parse anyway...');
      console.warn('Response preview:', response.substring(0, 300));
    }

    // Parse response (attempt even if validation fails)
    let parsedMCQ;
    let generatedMCQ;

    try {
      parsedMCQ = parseMCQResponse(response, provider);
      generatedMCQ = createGeneratedMCQ(parsedMCQ, provider);

      // Validate parsed data has minimum required fields
      if (!generatedMCQ.question || generatedMCQ.options.length < 4) {
        throw new Error('Parsed MCQ is missing critical fields');
      }
    } catch (parseError: any) {
      console.error('Failed to parse MCQ response:', parseError.message);
      console.error('Full response:', response);
      return NextResponse.json(
        { error: 'Generated MCQ does not match expected format. Please try again.' },
        { status: 500 }
      );
    }

    // Return the generated MCQ
    return NextResponse.json({
      success: true,
      mcq: generatedMCQ,
      generationTime,
      rawResponse: response, // Include raw response for debugging
    });
  } catch (error: any) {
    console.error('MCQ generation error:', error);

    // Handle specific errors
    if (error.message?.includes('API key')) {
      return NextResponse.json(
        { error: 'Invalid API key. Please check your configuration.' },
        { status: 401 }
      );
    }

    if (error.message?.includes('rate limit')) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again in a moment.' },
        { status: 429 }
      );
    }

    if (error.message?.includes('timeout')) {
      return NextResponse.json(
        { error: 'Request timeout. Please try again.' },
        { status: 504 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to generate MCQ. Please try again.' },
      { status: 500 }
    );
  }
}

/**
 * Get API key for the specified provider
 */
function getAPIKey(provider: AIProvider): string | undefined {
  switch (provider) {
    case 'claude':
      return process.env.ANTHROPIC_API_KEY;
    case 'openai':
      return process.env.OPENAI_API_KEY;
    case 'grok':
      return process.env.GROK_API_KEY;
    case 'glm':
      return process.env.GLM_API_KEY;
    default:
      return undefined;
  }
}

/**
 * Check if provider is enabled
 */
function isProviderEnabled(provider: AIProvider): boolean {
  const enabledMap = {
    claude: process.env.ENABLE_CLAUDE !== 'false',
    openai: process.env.ENABLE_OPENAI !== 'false',
    grok: process.env.ENABLE_GROK !== 'false',
    glm: process.env.ENABLE_GLM !== 'false',
  };

  return enabledMap[provider] ?? true;
}
