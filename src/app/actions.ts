'use server';

import { ai } from '@/ai/genkit';
import { translateQuery } from '@/ai/flows/multilingual-query-support';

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
