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
  targetLanguage: z.string().describe('The target language for the response.'),
});
export type TranslateQueryInput = z.infer<typeof TranslateQueryInputSchema>;

const TranslateQueryOutputSchema = z.object({
  translatedQuery: z.string().describe('The translated query in English.'),
  translatedResponse: z.string().describe('The translated response in the target language.'),
});
export type TranslateQueryOutput = z.infer<typeof TranslateQueryOutputSchema>;

export async function translateQuery(input: TranslateQueryInput): Promise<TranslateQueryOutput> {
  return translateQueryFlow(input);
}

const translatePrompt = ai.definePrompt({
  name: 'translatePrompt',
  input: {schema: TranslateQueryInputSchema},
  output: {schema: TranslateQueryOutputSchema},
  prompt: `You are a translation expert. Translate the user query to English and the chatbot response to the target language.

User Query: {{{query}}}
Target Language: {{{targetLanguage}}}

{{#if translatedQuery}}
Translated Query: {{{translatedQuery}}}
{{/if}}

{{#if translatedResponse}}
Translated Response: {{{translatedResponse}}}
{{/if}}`,
});

const translateQueryFlow = ai.defineFlow(
  {
    name: 'translateQueryFlow',
    inputSchema: TranslateQueryInputSchema,
    outputSchema: TranslateQueryOutputSchema,
  },
  async input => {
    // Translate the query to English
    const englishTranslation = await ai.generate({
      prompt: `Translate the following query to English: ${input.query}`,
    });

    const translatedQuery = englishTranslation.text;

    // Dummy chatbot response for testing purposes.
    const chatbotResponse = 'Groundwater levels are declining in several regions.';

    // Translate the chatbot response to the target language
    const targetLanguageTranslation = await ai.generate({
      prompt: `Translate the following response to ${input.targetLanguage}: ${chatbotResponse}`,
    });

    const translatedResponse = targetLanguageTranslation.text;

    return {
      translatedQuery: translatedQuery!,
      translatedResponse: translatedResponse!,
    };
  }
);
