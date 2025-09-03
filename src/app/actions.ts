'use server';

import { ai } from '@/ai/genkit';
import { translateQuery, detectLanguage as detectLanguageFlow, DetectLanguageInput } from '@/ai/flows/multilingual-query-support';

export async function detectLanguage(input: DetectLanguageInput): Promise<string> {
  if (!input.text) return 'English';
  try {
    const result = await detectLanguageFlow(input);
    // Default to English if detection is unclear or returns a non-string.
    return result.language || 'English';
  } catch (error) {
    console.error('Language detection error:', error);
    return 'English'; // Fallback to English on error
  }
}

export async function translateToEnglish(text: string): Promise<string> {
  if (!text) return '';
  try {
    const result = await ai.generate({
      prompt: `Translate the following text to English: "${text}"`,
    });
    return result.text || '';
  } catch (error) {
    console.error('Translation to English error:', error);
    return text;
  }
}


export async function translateResponse(response: string, targetLanguage: string): Promise<string> {
  if (!response || targetLanguage === 'English') return response;
  try {
    const result = await translateQuery({ query: '', response, targetLanguage });
    return result.translatedResponse;
  } catch (error) {
    console.error('Response translation error:', error);
    return response;
  }
}
