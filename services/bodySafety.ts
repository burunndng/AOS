import type { InjuryRestriction } from '../types.ts';

export const RED_FLAG_INJURY_PATTERN = /chest pain|shortness of breath|faint(?:ing|ed)?|loss of consciousness|seizure|stroke|fracture|broken bone|dislocation|acute trauma|head injury|spinal cord|numbness|tingling|weakness|paralysis|post[- ]?operative|surgery|surgical|tear|rupture|severe pain|worsening pain/i;

export function hasRedFlagInjuryText(value: string): boolean {
  return RED_FLAG_INJURY_PATTERN.test(value.trim());
}

export function validateWorkoutDuration(value: string | number): number | null {
  const duration = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(duration) || !Number.isInteger(duration) || duration < 15 || duration > 120) return null;
  return duration;
}

export function validateBodyInputs(input: {
  age: string | number;
  height: string | number;
  bodyweight: string | number;
  targetCalories?: string | number;
  proteinGramsPerKg?: string | number;
}): string | null {
  const age = Number(input.age);
  const height = Number(input.height);
  const bodyweight = Number(input.bodyweight);
  if (!Number.isFinite(age) || !Number.isInteger(age) || age < 18 || age > 100) return 'Age must be a whole number between 18 and 100.';
  if (!Number.isFinite(height) || height < 100 || height > 250) return 'Height must be between 100 and 250 cm.';
  if (!Number.isFinite(bodyweight) || bodyweight < 30 || bodyweight > 300) return 'Weight must be between 30 and 300 kg.';
  if (input.targetCalories !== undefined && String(input.targetCalories).trim() !== '') {
    const calories = Number(input.targetCalories);
    if (!Number.isFinite(calories) || calories < 1200 || calories > 5000) return 'Target calories must be between 1,200 and 5,000 kcal/day.';
  }
  if (input.proteinGramsPerKg !== undefined && String(input.proteinGramsPerKg).trim() !== '') {
    const protein = Number(input.proteinGramsPerKg);
    if (!Number.isFinite(protein) || protein < 0.8 || protein > 3.5) return 'Protein target must be between 0.8 and 3.5 g/kg.';
  }
  return null;
}

export function validateInjuryRestrictions(restrictions: InjuryRestriction[]): string | null {
  for (const restriction of restrictions) {
    if (restriction.severity === 'severe' && restriction.medicalClearance !== true) {
      return `Medical clearance is required before planning exercise around a severe ${restriction.bodyPart} restriction.`;
    }
    if (restriction.painLevel !== undefined && (!Number.isFinite(restriction.painLevel) || restriction.painLevel < 0 || restriction.painLevel > 10)) {
      return `Pain level for ${restriction.bodyPart} must be between 0 and 10.`;
    }
  }
  return null;
}

export function validateWorkoutResponse(data: any): string | null {
  if (!data || typeof data !== 'object' || !Array.isArray(data.workouts) || data.workouts.length === 0) return 'The workout service returned no usable workouts.';
  for (const workout of data.workouts) {
    if (!workout || typeof workout.name !== 'string' || !Number.isFinite(workout.duration) || workout.duration <= 0 || !Array.isArray(workout.exercises) || workout.exercises.length === 0) return 'The workout service returned an incomplete workout.';
    if (!['light', 'moderate', 'intense'].includes(workout.intensity) || !['beginner', 'intermediate', 'advanced'].includes(workout.difficulty)) return 'The workout service returned invalid intensity or difficulty.';
    for (const exercise of workout.exercises) {
      if (!exercise || typeof exercise.name !== 'string' || !Number.isFinite(exercise.sets) || exercise.sets < 1 || typeof exercise.reps !== 'string' || !Array.isArray(exercise.modifications) || !Array.isArray(exercise.formGuidance)) return 'The workout service returned an invalid exercise.';
    }
  }
  return null;
}

export function validateIntegralPlanResponse(data: any): string | null {
  if (!data || typeof data !== 'object' || !Array.isArray(data.days) || data.days.length !== 7) return 'The plan service must return exactly seven days.';
  const names = new Set(data.days.map((day: any) => day?.dayName));
  if (names.size !== 7 || [...names].some(name => typeof name !== 'string')) return 'The plan service returned duplicate or invalid day names.';
  return null;
}
