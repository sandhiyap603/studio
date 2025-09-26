"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { calculateBmi, convertImperialToMetric, getBmiCategory, type BmiResult } from '@/lib/bmi';
import { BmiResultCard } from '@/components/bmi-result';
import { getUnitSuggestions } from '@/app/actions';
import { Calculator, Loader2, Scale, Ruler } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  unitSystem: z.enum(['metric', 'imperial']),
  weight: z.string()
    .min(1, "Weight is required")
    .refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Must be a positive number"),
  height_m: z.string().optional()
    .refine(val => val ? (!isNaN(parseFloat(val)) && parseFloat(val) > 0) : true, "Must be a positive number"),
  height_ft: z.string().optional()
    .refine(val => val ? !isNaN(parseFloat(val)) && parseFloat(val) >= 0 : true, "Must be a non-negative number"),
  height_in: z.string().optional()
    .refine(val => val ? !isNaN(parseFloat(val)) && parseFloat(val) >= 0 : true, "Must be a non-negative number"),
}).superRefine((data, ctx) => {
  if (data.unitSystem === 'metric' && !data.height_m) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Height is required.", path: ['height_m'] });
  }
  if (data.unitSystem === 'imperial') {
    if (!data.height_ft && !data.height_in) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Height is required.", path: ['height_ft'] });
    }
    const ft = parseFloat(data.height_ft || '0');
    const inches = parseFloat(data.height_in || '0');
    if (ft <= 0 && inches <= 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Total height must be positive.", path: ['height_ft'] });
    }
  }
});

type FormValues = z.infer<typeof formSchema>;

export function BmiCalculator() {
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");
  const [result, setResult] = useState<BmiResult | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      unitSystem: "metric",
      weight: "",
      height_m: "",
      height_ft: "",
      height_in: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    let weightKg: number;
    let heightM: number;

    const weight = parseFloat(values.weight);

    if (values.unitSystem === 'metric') {
      weightKg = weight;
      heightM = parseFloat(values.height_m!);
    } else {
      const heightFt = parseFloat(values.height_ft || '0');
      const heightIn = parseFloat(values.height_in || '0');
      const converted = convertImperialToMetric(weight, heightFt, heightIn);
      weightKg = converted.weightKg;
      heightM = converted.heightM;
    }

    const bmi = calculateBmi(weightKg, heightM);
    const categoryKey = getBmiCategory(bmi);

    setResult({ bmi, categoryKey });
  };
  
  const handleUnitChange = (value: string) => {
    const newUnitSystem = value as "metric" | "imperial";
    setUnitSystem(newUnitSystem);
    form.setValue('unitSystem', newUnitSystem);
    form.clearErrors();
    setResult(null);
  };

  const handleSuggestion = async () => {
    const weight = form.getValues('weight');
    const height = unitSystem === 'metric' ? form.getValues('height_m') : `${form.getValues('height_ft')}'${form.getValues('height_in')}"`;

    if(weight && height) {
      setIsSuggesting(true);
      try {
        const suggestion = await getUnitSuggestions({ weight, height });
        if (suggestion) {
          const suggestedSystem = suggestion.suggestedWeightUnit === 'kg' ? 'metric' : 'imperial';
          if (suggestedSystem !== unitSystem) {
            setUnitSystem(suggestedSystem);
            form.setValue('unitSystem', suggestedSystem);
            toast({
              title: "Unit System Suggested",
              description: `We've switched to the ${suggestedSystem} system based on your input.`,
            });
          }
        }
      } catch (error) {
        console.error("AI suggestion failed", error);
        toast({
          variant: "destructive",
          title: "Suggestion Failed",
          description: "Could not get unit suggestions from AI.",
        });
      } finally {
        setIsSuggesting(false);
      }
    }
  };

  return (
    <div className="mt-8 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
      <Card className="w-full shadow-lg border-2 border-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl text-primary">
            <Calculator />
            CALCULATOR
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <Tabs value={unitSystem} onValueChange={handleUnitChange} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="metric">Metric</TabsTrigger>
                  <TabsTrigger value="imperial">Imperial</TabsTrigger>
                </TabsList>
                <div className="mt-6 space-y-4">
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2"><Scale size={16}/> Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'})</FormLabel>
                        <FormControl>
                          <Input placeholder={unitSystem === 'metric' ? 'e.g., 70' : 'e.g., 154'} {...field} type="number" onBlur={handleSuggestion} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <TabsContent value="metric" className="space-y-4">
                  <FormField
                    control={form.control}
                    name="height_m"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2"><Ruler size={16}/> Height (m)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 1.75" {...field} type="number" onBlur={handleSuggestion} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>
                <TabsContent value="imperial" className="space-y-4">
                   <FormItem>
                    <FormLabel className="flex items-center gap-2"><Ruler size={16}/> Height (ft and in)</FormLabel>
                    <div className="flex gap-4">
                      <FormField
                        control={form.control}
                        name="height_ft"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input placeholder="e.g., 5" {...field} type="number" onBlur={handleSuggestion} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="height_in"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input placeholder="e.g., 9" {...field} type="number" onBlur={handleSuggestion} />
                            </FormControl>
                             <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </FormItem>
                </TabsContent>
              </Tabs>
              
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || isSuggesting}>
                {(form.formState.isSubmitting || isSuggesting) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Calculate BMI
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="w-full">
        <BmiResultCard result={result} />
      </div>
    </div>
  );
}
