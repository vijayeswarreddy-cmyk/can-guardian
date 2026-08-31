import { PatientData } from './samplePatients';
import { calculateHRVMetrics } from './ecgGenerator';

export interface PredictionResult {
  riskScore: number; // 0 to 100
  stage: 'Healthy' | 'Early' | 'Mild' | 'Moderate' | 'Severe';
  reliabilityScore: number; // 0 to 100
  confidenceLevel: 'High' | 'Medium' | 'Low';
  mcSamples: number[]; // 50 runs of simulated MC Dropout
  modalityWeights: {
    ecg: number;
    hrv: number;
    clinical: number;
    lifestyle: number;
  };
  shapValues: { name: string; value: number; description: string; positive: boolean }[];
  qualityIssues: string[];
}

/**
 * Executes a simulated neural network and clinical prediction pipeline.
 * Runs in real-time, responding instantly to slider edits.
 */
export function runPredictionPipeline(patient: PatientData): PredictionResult {
  const qualityIssues: string[] = [];
  if (patient.noiseLevel > 0.15 && patient.noiseLevel <= 0.3) {
    qualityIssues.push("Moderate ECG signal noise detected. Applying bandpass filtering.");
  } else if (patient.noiseLevel > 0.3) {
    qualityIssues.push("Critical high frequency noise / baseline wander. ResNet CNN reliability reduced.");
  }
  
  // Basic reliability calculation
  const reliabilityScore = Math.max(35, Math.round(100 - (patient.noiseLevel * 120)));
  
  // Calculate HRV parameters dynamically based on sample type and base HR
  const hrv = calculateHRVMetrics(patient.ecgSampleType, patient.heartRate);
  
  // 2. MODALITY ENCODERS (Simulating intermediate representations)
  // XGBoost Clinical Encoder Score (0 to 100)
  let clinicalScore = 0;
  
  // HbA1c contribution
  if (patient.hba1c > 6.0) {
    clinicalScore += Math.pow(patient.hba1c - 6.0, 1.5) * 12;
  } else {
    clinicalScore += (patient.hba1c - 5.5) * 5; // tiny contribution or protective
  }
  
  // Blood Pressure contribution
  const avgBP = (patient.systolicBP + 2 * patient.diastolicBP) / 3; // MAP
  if (avgBP > 100) {
    clinicalScore += (avgBP - 100) * 1.2;
  }
  
  // Ewing Battery Score calculation
  // Valsalva Ratio (normal >= 1.21, borderline 1.11-1.20, abnormal <= 1.10)
  if (patient.ewingValsalva <= 1.10) {
    clinicalScore += 18;
  } else if (patient.ewingValsalva <= 1.20) {
    clinicalScore += 8;
  }
  
  // Deep Breathing (normal >= 15, borderline 11-14, abnormal <= 10)
  if (patient.ewingDeepBreathing <= 10) {
    clinicalScore += 20;
  } else if (patient.ewingDeepBreathing <= 14) {
    clinicalScore += 10;
  }
  
  // Orthostatic Drop (normal <= 10, borderline 11-29, abnormal >= 30)
  if (patient.ewingOrthostaticDrop >= 30) {
    clinicalScore += 22;
  } else if (patient.ewingOrthostaticDrop >= 11) {
    clinicalScore += 12;
  }
  
  // 30:15 Ratio (normal >= 1.04, borderline 1.01-1.03, abnormal <= 1.00)
  if (patient.ewing3015 <= 1.00) {
    clinicalScore += 15;
  } else if (patient.ewing3015 <= 1.03) {
    clinicalScore += 7;
  }
  
  clinicalScore = Math.min(100, Math.max(0, clinicalScore));
  
  // HRV Transformer Encoder Score (0 to 100)
  let hrvScore = 0;
  if (hrv.sdnn < 20) hrvScore += 30;
  else if (hrv.sdnn < 45) hrvScore += 15;
  
  if (hrv.rmssd < 15) hrvScore += 35;
  else if (hrv.rmssd < 30) hrvScore += 18;
  
  if (hrv.pnn50 < 3.0) hrvScore += 15;
  if (hrv.lfhfRatio > 3.0) hrvScore += 20;
  hrvScore = Math.min(100, Math.max(0, hrvScore));
  
  // ECG 1D ResNet CNN Score (0 to 100)
  let ecgScore = 0;
  if (patient.ecgSampleType === 'tachycardia') ecgScore += 65;
  else if (patient.ecgSampleType === 'flat-hrv') ecgScore += 45;
  else if (patient.ecgSampleType === 'low-voltage') ecgScore += 20;
  
  if (patient.heartRate > 90) ecgScore += 30; // fixed tachycardia is a key sign
  ecgScore = Math.min(100, Math.max(0, ecgScore));
  
  // Lifestyle MLP Encoder Score (0 to 100)
  let lifestyleScore = 50; // neutral starting point
  if (patient.activity === 'Sedentary') lifestyleScore += 25;
  else if (patient.activity === 'Active') lifestyleScore -= 20;
  
  if (patient.diet === 'High-Carb' || patient.diet === 'High-Sodium') lifestyleScore += 15;
  else if (patient.diet === 'Mediterranean') lifestyleScore -= 15;
  
  if (patient.sleep === 'Poor') lifestyleScore += 10;
  else if (patient.sleep === 'Good') lifestyleScore -= 10;
  
  if (patient.stress === 'High') lifestyleScore += 12;
  else if (patient.stress === 'Low') lifestyleScore -= 10;
  lifestyleScore = Math.min(100, Math.max(0, lifestyleScore));
  
  // 3. CROSS-MODAL ATTENTION FUSION
  // Dynamic weight calculations based on signal noise
  let baseEcgWeight = 0.30;
  let baseHrvWeight = 0.30;
  let baseClinicalWeight = 0.25;
  let baseLifestyleWeight = 0.15;
  
  // Penalize ECG weight if noisy, transfer weight to clinical and lifestyle
  const noiseFactor = Math.min(1.0, patient.noiseLevel);
  const ecgWeightPenalty = baseEcgWeight * noiseFactor * 0.8;
  
  const fusedEcgWeight = baseEcgWeight - ecgWeightPenalty;
  
  // Redistribute remaining weight
  const redistributionSum = baseHrvWeight + baseClinicalWeight + baseLifestyleWeight;
  const fusedHrvWeight = baseHrvWeight + (ecgWeightPenalty * (baseHrvWeight / redistributionSum));
  const fusedClinicalWeight = baseClinicalWeight + (ecgWeightPenalty * (baseClinicalWeight / redistributionSum));
  const fusedLifestyleWeight = baseLifestyleWeight + (ecgWeightPenalty * (baseLifestyleWeight / redistributionSum));
  
  // Fused patient representation risk score
  const rawFusedScore = (
    ecgScore * fusedEcgWeight +
    hrvScore * fusedHrvWeight +
    clinicalScore * fusedClinicalWeight +
    lifestyleScore * fusedLifestyleWeight
  );
  
  // Apply final scaling
  const finalRiskScore = Math.min(100, Math.max(2, Math.round(rawFusedScore)));
  
  // 4. TEMPORAL TRANSFORMER CLASSIFICATION
  let stage: 'Healthy' | 'Early' | 'Mild' | 'Moderate' | 'Severe' = 'Healthy';
  if (finalRiskScore > 80) stage = 'Severe';
  else if (finalRiskScore > 60) stage = 'Moderate';
  else if (finalRiskScore > 40) stage = 'Mild';
  else if (finalRiskScore > 20) stage = 'Early';
  
  // 5. MONTE CARLO DROPOUT SIMULATION (50 runs)
  const mcSamples: number[] = [];
  // Standard deviation spikes near decision boundaries to indicate high model uncertainty
  const isNearBoundary = 
    Math.abs(finalRiskScore - 20) < 6 ||
    Math.abs(finalRiskScore - 40) < 6 ||
    Math.abs(finalRiskScore - 60) < 6 ||
    Math.abs(finalRiskScore - 80) < 6;
    
  const dropoutStdDev = isNearBoundary ? 9.5 : 4.0;
  
  for (let s = 0; s < 50; s++) {
    // Box-Muller transform for gaussian sampling
    const u1 = Math.random() || 0.0001;
    const u2 = Math.random() || 0.0001;
    const randStdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    const sample = Math.round(finalRiskScore + randStdNormal * dropoutStdDev);
    mcSamples.push(Math.min(100, Math.max(0, sample)));
  }
  
  // Calculate classification confidence based on MC sample alignment
  const sampleClasses = mcSamples.map(s => {
    if (s > 80) return 'Severe';
    if (s > 60) return 'Moderate';
    if (s > 40) return 'Mild';
    if (s > 20) return 'Early';
    return 'Healthy';
  });
  
  const classCounts = sampleClasses.reduce((acc, c) => {
    acc[c] = (acc[c] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const maxClassCount = Math.max(...Object.values(classCounts));
  const agreementRatio = maxClassCount / 50;
  
  let confidenceLevel: 'High' | 'Medium' | 'Low' = 'High';
  if (agreementRatio < 0.65) {
    confidenceLevel = 'Low';
  } else if (agreementRatio < 0.85) {
    confidenceLevel = 'Medium';
  }
  
  // 6. SHAP EXPLAINABILITY VALUES
  // Compute individual SHAP contributions to baseline risk (assumed average is ~40)
  const shapValuesList = [
    {
      name: "HbA1c Level",
      value: patient.hba1c > 6.0 ? (patient.hba1c - 6.0) * 6 : (patient.hba1c - 5.5) * 4,
      description: patient.hba1c > 6.5 ? `Elevated glucose control (${patient.hba1c}%)` : `Normal glucose control (${patient.hba1c}%)`
    },
    {
      name: "Systolic Blood Pressure",
      value: (patient.systolicBP - 120) * 0.25,
      description: patient.systolicBP > 140 ? `Systolic hypertension (${patient.systolicBP} mmHg)` : `Normal systolic pressure (${patient.systolicBP} mmHg)`
    },
    {
      name: "Autonomic Ewing Battery",
      value: (patient.ewingValsalva < 1.15 ? 12 : -3) + (patient.ewingDeepBreathing < 10 ? 15 : -4) + (patient.ewingOrthostaticDrop > 20 ? 15 : -3),
      description: `Ewing test responses (Valsalva: ${patient.ewingValsalva}, DB: ${patient.ewingDeepBreathing} bpm, Ortho Drop: ${patient.ewingOrthostaticDrop} mmHg)`
    },
    {
      name: "HRV (RMSSD)",
      value: hrv.rmssd < 20 ? 16 : hrv.rmssd > 50 ? -12 : -2,
      description: hrv.rmssd < 25 ? `Depressed parasympathetic tone (RMSSD: ${hrv.rmssd}ms)` : `Healthy vagal HRV (RMSSD: ${hrv.rmssd}ms)`
    },
    {
      name: "HRV (SDNN)",
      value: hrv.sdnn < 30 ? 14 : hrv.sdnn > 60 ? -10 : -1,
      description: hrv.sdnn < 35 ? `Reduced total variability (SDNN: ${hrv.sdnn}ms)` : `Healthy variability (SDNN: ${hrv.sdnn}ms)`
    },
    {
      name: "ECG Waveform Morphology",
      value: patient.ecgSampleType === 'tachycardia' ? 12 : patient.ecgSampleType === 'low-voltage' ? 5 : -4,
      description: patient.ecgSampleType === 'tachycardia' ? "Fixed tachycardia shape" : "Normal sinus rhythm shape"
    },
    {
      name: "Physical Activity",
      value: patient.activity === 'Sedentary' ? 8 : patient.activity === 'Active' ? -8 : 0,
      description: patient.activity === 'Sedentary' ? "Sedentary lifestyle pattern" : "Active lifestyle pattern"
    },
    {
      name: "Dietary Habits",
      value: patient.diet === 'High-Carb' || patient.diet === 'High-Sodium' ? 6 : -5,
      description: `Diet category: ${patient.diet}`
    }
  ];
  
  // Sort SHAP values by absolute impact
  const shapValues = shapValuesList
    .map(item => ({
      ...item,
      value: parseFloat(item.value.toFixed(1)),
      positive: item.value >= 0
    }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
    
  return {
    riskScore: finalRiskScore,
    stage,
    reliabilityScore,
    confidenceLevel,
    mcSamples,
    modalityWeights: {
      ecg: parseFloat(fusedEcgWeight.toFixed(3)),
      hrv: parseFloat(fusedHrvWeight.toFixed(3)),
      clinical: parseFloat(fusedClinicalWeight.toFixed(3)),
      lifestyle: parseFloat(fusedLifestyleWeight.toFixed(3))
    },
    shapValues,
    qualityIssues
  };
}
