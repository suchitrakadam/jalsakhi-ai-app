'use server';

/**
 * @fileOverview A multilingual query support AI agent.
 *
 * - translateQuery - A function that translates user queries to English and chatbot responses to the user's language.
 * - detectLanguage - A function that detects the language of a given text.
 * - TranslateQueryInput - The input type for the translateQuery function.
 * - TranslateQueryOutput - The return type for the translateQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectLanguageInputSchema = z.object({
  text: z.string().describe('The text to detect the language of.'),
});
export type DetectLanguageInput = z.infer<typeof DetectLanguageInputSchema>;

const DetectLanguageOutputSchema = z.object({
  language: z.string().describe('The detected language name (e.g., "English", "Hindi").'),
});
export type DetectLanguageOutput = z.infer<typeof DetectLanguageOutputSchema>;

export async function detectLanguage(
  input: DetectLanguageInput
): Promise<DetectLanguageOutput> {
  return detectLanguageFlow(input);
}

const detectLanguageFlow = ai.defineFlow(
  {
    name: 'detectLanguageFlow',
    inputSchema: DetectLanguageInputSchema,
    outputSchema: DetectLanguageOutputSchema,
  },
  async input => {
    const llmResponse = await ai.generate({
      prompt: `Detect the language of the following text. Respond with only the name of the language (e.g., "English", "Hindi").\n\nText: "${input.text}"`,
    });
    return {
      language: llmResponse.text,
    };
  }
);


const TranslateQueryInputSchema = z.object({
  query: z.string().describe('The user query in any Indian regional language.'),
  response: z.string().describe('The chatbot response in English.'),
  targetLanguage: z.string().describe('The target language for the response.'),
});
export type TranslateQueryInput = z.infer<typeof TranslateQueryInputSchema>;

const TranslateQueryOutputSchema = z.object({
  translatedResponse: z
    .string()
    .describe('The translated response in the target language.'),
});
export type TranslateQueryOutput = z.infer<typeof TranslateQueryOutputSchema>;

export async function translateQuery(
  input: TranslateQueryInput
): Promise<TranslateQueryOutput> {
  return translateQueryFlow(input);
}

const translateQueryFlow = ai.defineFlow(
  {
    name: 'translateQueryFlow',
    inputSchema: TranslateQueryInputSchema,
    outputSchema: TranslateQueryOutputSchema,
  },
  async input => {
    // Translate the chatbot response to the target language
    const targetLanguageTranslation = await ai.generate({
      prompt: `Translate the following response to ${input.targetLanguage}: ${input.response}`,
    });

    const translatedResponse = targetLanguageTranslation.text;

    return {
      translatedResponse: translatedResponse!,
    };
  }
);
