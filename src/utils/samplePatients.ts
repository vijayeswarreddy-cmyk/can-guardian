export interface PatientData {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  hba1c: number; // %
  systolicBP: number; // mmHg
  diastolicBP: number; // mmHg
  bmi: number;
  heartRate: number; // bpm
  ewingValsalva: number; // Valsalva Ratio
  ewingDeepBreathing: number; // HR variation (bpm)
  ewingOrthostaticDrop: number; // Systolic drop (mmHg)
  ewing3015: number; // 30:15 ratio
  diet: 'Balanced' | 'High-Carb' | 'High-Sodium' | 'Mediterranean';
  activity: 'Sedentary' | 'Moderate' | 'Active';
  sleep: 'Poor' | 'Moderate' | 'Good';
  stress: 'Low' | 'Medium' | 'High';
  noiseLevel: number; // 0 to 1 scale of noise in ECG signal
  ecgSampleType: 'normal' | 'low-voltage' | 'tachycardia' | 'flat-hrv';
}

export const samplePatients: PatientData[] = [
  {
    id: "pat_001",
    name: "Eleanor Vance (Healthy Control)",
    age: 42,
    gender: "Female",
    hba1c: 5.4,
    systolicBP: 116,
    diastolicBP: 74,
    bmi: 22.8,
    heartRate: 64,
    ewingValsalva: 1.45, // Normal >= 1.21
    ewingDeepBreathing: 18, // Normal >= 15 bpm
    ewingOrthostaticDrop: 4, // Normal <= 10 mmHg
    ewing3015: 1.12, // Normal >= 1.04
    diet: "Mediterranean",
    activity: "Active",
    sleep: "Good",
    stress: "Low",
    noiseLevel: 0.05, // very clean
    ecgSampleType: "normal"
  },
  {
    id: "pat_002",
    name: "Marcus Brody (Early CAN)",
    age: 55,
    gender: "Male",
    hba1c: 6.7,
    systolicBP: 132,
    diastolicBP: 82,
    bmi: 26.5,
    heartRate: 72,
    ewingValsalva: 1.25, // Borderline (1.21 is cutoff)
    ewingDeepBreathing: 13, // Borderline (11-14 bpm)
    ewingOrthostaticDrop: 9, // Normal but high
    ewing3015: 1.05, // Normal
    diet: "Balanced",
    activity: "Moderate",
    sleep: "Moderate",
    stress: "Medium",
    noiseLevel: 0.12,
    ecgSampleType: "normal"
  },
  {
    id: "pat_003",
    name: "Sarah Connor (Mild CAN)",
    age: 49,
    gender: "Female",
    hba1c: 7.6,
    systolicBP: 138,
    diastolicBP: 88,
    bmi: 29.1,
    heartRate: 80,
    ewingValsalva: 1.15, // Borderline/Abnormal
    ewingDeepBreathing: 9, // Abnormal <= 10 bpm
    ewingOrthostaticDrop: 12, // Borderline (11-29 mmHg)
    ewing3015: 1.02, // Borderline
    diet: "High-Carb",
    activity: "Sedentary",
    sleep: "Moderate",
    stress: "High",
    noiseLevel: 0.08,
    ecgSampleType: "low-voltage"
  },
  {
    id: "pat_004",
    name: "Arthur Pendelton (Moderate CAN)",
    age: 63,
    gender: "Male",
    hba1c: 8.5,
    systolicBP: 148,
    diastolicBP: 94,
    bmi: 31.4,
    heartRate: 88,
    ewingValsalva: 1.08, // Abnormal <= 1.10
    ewingDeepBreathing: 6, // Abnormal
    ewingOrthostaticDrop: 24, // Abnormal (borderline range but high)
    ewing3015: 0.98, // Abnormal <= 1.00
    diet: "High-Sodium",
    activity: "Sedentary",
    sleep: "Poor",
    stress: "High",
    noiseLevel: 0.35, // High noise level (checks preprocessing well!)
    ecgSampleType: "flat-hrv"
  },
  {
    id: "pat_005",
    name: "Diana Prince (Severe CAN)",
    age: 67,
    gender: "Female",
    hba1c: 10.2,
    systolicBP: 165,
    diastolicBP: 98,
    bmi: 34.2,
    heartRate: 98, // Fixed resting tachycardia
    ewingValsalva: 1.02, // Severely abnormal
    ewingDeepBreathing: 3, // Severely abnormal
    ewingOrthostaticDrop: 34, // Severely abnormal >= 30 mmHg
    ewing3015: 0.92, // Severely abnormal
    diet: "High-Carb",
    activity: "Sedentary",
    sleep: "Poor",
    stress: "High",
    noiseLevel: 0.15,
    ecgSampleType: "tachycardia"
  }
];
