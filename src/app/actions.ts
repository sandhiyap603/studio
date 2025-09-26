"use server";

import { suggestUnitConversion, SuggestUnitConversionInput, SuggestUnitConversionOutput } from '@/ai/flows/suggest-unit-conversion';

export async function getUnitSuggestions(input: SuggestUnitConversionInput): Promise<SuggestUnitConversionOutput | null> {
    try {
        const result = await suggestUnitConversion(input);
        return result;
    } catch (error) {
        console.error("AI unit suggestion failed:", error);
        return null;
    }
}
