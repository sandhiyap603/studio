export const BMI_CATEGORIES = {
  UNDERWEIGHT: {
    label: 'Underweight',
    range: [0, 18.49],
    color: 'hsl(205, 90%, 61%)',
  },
  NORMAL: {
    label: 'Normal weight',
    range: [18.5, 24.99],
    color: 'hsl(135, 65%, 45%)',
  },
  OVERWEIGHT: {
    label: 'Overweight',
    range: [25, 29.99],
    color: 'hsl(45, 100%, 51%)',
  },
  OBESE_1: {
    label: 'Obese Class I',
    range: [30, 34.99],
    color: 'hsl(25, 95%, 53%)',
  },
  OBESE_2: {
    label: 'Obese Class II',
    range: [35, 39.99],
    color: 'hsl(10, 90%, 50%)',
  },
  OBESE_3: {
    label: 'Obese Class III',
    range: [40, 100], 
    color: 'hsl(350, 80%, 50%)',
  },
} as const;

export type BmiCategoryKey = keyof typeof BMI_CATEGORIES;

export type BmiResult = {
  bmi: number;
  categoryKey: BmiCategoryKey;
};

export const getBmiCategory = (bmi: number): BmiCategoryKey => {
  if (bmi < BMI_CATEGORIES.NORMAL.range[0]) return 'UNDERWEIGHT';
  if (bmi < BMI_CATEGORIES.OVERWEIGHT.range[0]) return 'NORMAL';
  if (bmi < BMI_CATEGORIES.OBESE_1.range[0]) return 'OVERWEIGHT';
  if (bmi < BMI_CATEGORIES.OBESE_2.range[0]) return 'OBESE_1';
  if (bmi < BMI_CATEGORIES.OBESE_3.range[0]) return 'OBESE_2';
  return 'OBESE_3';
};

export const calculateBmi = (weightKg: number, heightM: number): number => {
  if (heightM <= 0) return 0;
  return weightKg / (heightM * heightM);
};

export const convertImperialToMetric = (
    weightLbs: number,
    heightFt: number,
    heightIn: number
  ): { weightKg: number, heightM: number } => {
    const weightKg = weightLbs * 0.453592;
    const heightM = (heightFt * 0.3048) + (heightIn * 0.0254);
    return { weightKg, heightM };
};
