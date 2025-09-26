'use server';

/**
 * @fileOverview Suggests the appropriate unit system (metric or imperial) based on user input.
 *
 * - suggestUnitConversion - A function that suggests the unit system.
 * - SuggestUnitConversionInput - The input type for the suggestUnitConversion function.
 * - SuggestUnitConversionOutput - The return type for the suggestUnitConversion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestUnitConversionInputSchema = z.object({
  weight: z
    .string()
    .describe('The weight entered by the user, with or without units.'),
  height: z
    .string()
    .describe('The height entered by the user, with or without units.'),
});
export type SuggestUnitConversionInput = z.infer<
  typeof SuggestUnitConversionInputSchema
>;

const SuggestUnitConversionOutputSchema = z.object({
  suggestedWeightUnit: z
    .enum(['kg', 'lb'])
    .describe('The suggested unit for weight (kg or lb).'),
  suggestedHeightUnit: z
    .enum(['m', 'ft'])
    .describe('The suggested unit for height (m or ft).'),
  confidence: z
    .number()
    .describe(
      'A confidence score (0-1) indicating the certainty of the unit suggestions.'
    ),
});
export type SuggestUnitConversionOutput = z.infer<
  typeof SuggestUnitConversionOutputSchema
>;

export async function suggestUnitConversion(
  input: SuggestUnitConversionInput
): Promise<SuggestUnitConversionOutput> {
  return suggestUnitConversionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestUnitConversionPrompt',
  input: {schema: SuggestUnitConversionInputSchema},
  output: {schema: SuggestUnitConversionOutputSchema},
  prompt: `Based on the user's input for weight and height, suggest the most likely unit system (metric or imperial). Provide a confidence score (0-1) for your suggestion.

Weight: {{{weight}}}
Height: {{{height}}}

Consider common unit usage in different regions. If the input is ambiguous, default to the metric system.

Output the suggested weight unit (kg or lb), the suggested height unit (m or ft), and a confidence score.

Ensure that the response is valid JSON conforming to the schema.`,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const suggestUnitConversionFlow = ai.defineFlow(
  {
    name: 'suggestUnitConversionFlow',
    inputSchema: SuggestUnitConversionInputSchema,
    outputSchema: SuggestUnitConversionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
