'use server';
/**
 * @fileOverview This file defines a Genkit flow for querying groundwater data using natural language.
 *
 * The flow takes a natural language query as input and returns a response containing the answer to the query.
 * - naturalLanguageDataQuery - The function that initiates the data query process.
 * - NaturalLanguageDataQueryInput - The input type for the naturalLanguageDataQuery function.
 * - NaturalLanguageDataQueryOutput - The return type for the naturalLanguageDataQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NaturalLanguageDataQueryInputSchema = z.object({
  query: z.string().describe('The natural language query about groundwater data.'),
});
export type NaturalLanguageDataQueryInput = z.infer<typeof NaturalLanguageDataQueryInputSchema>;

const NaturalLanguageDataQueryOutputSchema = z.object({
  response: z.string().describe('The response to the natural language query.'),
});
export type NaturalLanguageDataQueryOutput = z.infer<typeof NaturalLanguageDataQueryOutputSchema>;

export async function naturalLanguageDataQuery(input: NaturalLanguageDataQueryInput): Promise<NaturalLanguageDataQueryOutput> {
  return naturalLanguageDataQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'naturalLanguageDataQueryPrompt',
  input: {schema: NaturalLanguageDataQueryInputSchema},
  output: {schema: NaturalLanguageDataQueryOutputSchema},
  prompt: `You are an intelligent virtual assistant for INGRES, the India Ground Water Resource Estimation System.
  Respond to the following user query about groundwater data:
  {{{query}}}
  Use your knowledge and any available tools to provide a clear and concise answer.
`,
});

const naturalLanguageDataQueryFlow = ai.defineFlow(
  {
    name: 'naturalLanguageDataQueryFlow',
    inputSchema: NaturalLanguageDataQueryInputSchema,
    outputSchema: NaturalLanguageDataQueryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output || { response: "I'm sorry, I couldn't find an answer to that. Can you please try rephrasing your question?" };
  }
);
