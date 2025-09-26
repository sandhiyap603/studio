import { BmiCalculator } from '@/components/bmi-calculator';
import { Weight } from 'lucide-react';

export default function Home() {
  return (
    <div className="relative min-h-screen w-full bg-background font-body text-foreground">
      <main className="container mx-auto flex max-w-5xl flex-col items-center px-4 py-8 md:py-16">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary/10 p-3 shadow-md">
            <Weight className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-primary font-headline sm:text-5xl">
            BMI Insights
          </h1>
        </div>
        <p className="mt-4 max-w-2xl text-center text-lg text-muted-foreground">
          Calculate your Body Mass Index with ease. Get suggestions for units and see your result on an interactive chart.
        </p>
        
        <BmiCalculator />

      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        Powered by Next.js, ShadCN UI, and Genkit AI.
      </footer>
    </div>
  );
}
