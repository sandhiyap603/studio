"use client";

import { BarChart, Label, ReferenceArea, ReferenceLine, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BMI_CATEGORIES, type BmiResult } from '@/lib/bmi';
import { TrendingUp, BarChart2 } from 'lucide-react';

interface BmiResultCardProps {
  result: BmiResult | null;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const category = Object.values(BMI_CATEGORIES).find(cat => payload[0].value >= cat.range[0] && payload[0].value <= cat.range[1]);
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <p className="font-bold text-lg">{`BMI: ${payload[0].value.toFixed(1)}`}</p>
        {category && <p style={{ color: category.color }}>{category.label}</p>}
      </div>
    );
  }

  return null;
};


export function BmiResultCard({ result }: BmiResultCardProps) {
  if (!result) {
    return (
      <Card className="w-full min-h-[350px] flex items-center justify-center border-dashed border-2 shadow-lg">
        <CardContent className="text-center text-muted-foreground p-6">
          <BarChart2 className="mx-auto h-12 w-12" />
          <p className="mt-4 text-lg font-medium">Your BMI result will appear here.</p>
          <p>Fill out the form and click "Calculate BMI".</p>
        </CardContent>
      </Card>
    );
  }

  const { bmi, categoryKey } = result;
  const category = BMI_CATEGORIES[categoryKey];

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl text-primary">
          <TrendingUp />
          Your Result
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <p className="text-muted-foreground">Your Body Mass Index (BMI) is</p>
          <p className="text-6xl font-bold text-primary">{bmi.toFixed(1)}</p>
          <Badge
            className="mt-2 text-lg"
            style={{ backgroundColor: category.color, color: 'white' }}
          >
            {category.label}
          </Badge>
        </div>

        <div className="h-[120px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={[{ name: 'BMI', bmi }]}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <XAxis type="number" domain={[10, 50]} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis type="category" dataKey="name" hide />
              <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}}/>

              {Object.values(BMI_CATEGORIES).map(cat => (
                <ReferenceArea
                  key={cat.label}
                  x1={cat.range[0]}
                  x2={cat.range[1]}
                  fill={cat.color}
                  fillOpacity={0.2}
                  ifOverflow="visible"
                />
              ))}

              <ReferenceLine
                x={bmi}
                stroke={category.color}
                strokeWidth={4}
                ifOverflow="visible"
                isAnimationActive
                animationDuration={500}
              >
                <Label
                  value={`You are here: ${bmi.toFixed(1)}`}
                  position="top"
                  fill="hsl(var(--foreground))"
                  fontSize={14}
                  fontWeight="bold"
                />
              </ReferenceLine>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          {Object.values(BMI_CATEGORIES).map(cat => (
            <div key={cat.label} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></div>
              <div>
                <p className="font-semibold">{cat.label}</p>
                <p className="text-muted-foreground">{cat.range[1] === 100 ? `> ${cat.range[0]}` : `${cat.range[0]} - ${cat.range[1]}`}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
