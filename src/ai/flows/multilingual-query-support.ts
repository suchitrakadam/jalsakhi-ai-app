'use server';

/**
 * @fileOverview A multilingual query support AI agent.
 *
 * - translateQuery - A function that translates user queries to English and chatbot responses to the user's language.
 * - TranslateQueryInput - The input type for the translateQuery function.
 * - TranslateQueryOutput - The return type for the translateQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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
