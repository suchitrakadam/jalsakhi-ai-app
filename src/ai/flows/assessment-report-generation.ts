// This file is machine-generated - edit at your own risk!

'use server';

/**
 * @fileOverview Generates summary reports of groundwater assessment data based on user queries.
 *
 * - generateAssessmentReport - A function that generates the assessment report.
 * - GenerateAssessmentReportInput - The input type for the generateAssessmentReport function.
 * - GenerateAssessmentReportOutput - The return type for the generateAssessmentReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAssessmentReportInputSchema = z.object({
  query: z.string().describe('The user query for groundwater assessment data.'),
});

export type GenerateAssessmentReportInput = z.infer<
  typeof GenerateAssessmentReportInputSchema
>;

const GenerateAssessmentReportOutputSchema = z.object({
  report: z.string().describe('The generated summary report in Markdown format.'),
});

export type GenerateAssessmentReportOutput = z.infer<
  typeof GenerateAssessmentReportOutputSchema
>;

export async function generateAssessmentReport(
  input: GenerateAssessmentReportInput
): Promise<GenerateAssessmentReportOutput> {
  return assessmentReportGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assessmentReportGenerationPrompt',
  input: {schema: GenerateAssessmentReportInputSchema},
  output: {schema: GenerateAssessmentReportOutputSchema},
  prompt: `You are an AI assistant specialized in generating summary reports of groundwater assessment data for India.

  Based on the user's query, create a comprehensive and informative report in Markdown format.
  
  The report should be well-structured. Use headings, subheadings, bullet points, and bold text to improve readability.
  Where applicable, include data-driven insights and suggest potential implications.
  Begin with a title and a brief introduction summarizing the report's purpose.

  User Query: {{{query}}}
`,
});

const assessmentReportGenerationFlow = ai.defineFlow(
  {
    name: 'assessmentReportGenerationFlow',
    inputSchema: GenerateAssessmentReportInputSchema,
    outputSchema: GenerateAssessmentReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
