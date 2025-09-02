'use server';

import { ai } from '@/ai/genkit';

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  if (!text) return '';
  try {
    const result = await ai.generate({
      prompt: `Translate the following text to ${targetLanguage}: "${text}"`,
    });
    return result.text() || '';
  } catch (error) {
    console.error('Translation error:', error);
    // Return original text in case of an error
    return text;
  }
}
