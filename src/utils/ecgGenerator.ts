export interface ECGDataPoint {
  time: number;
  raw: number;
  filtered: number;
  isPeak: boolean;
}

export interface HRVMetrics {
  sdnn: number; // ms
  rmssd: number; // ms
  pnn50: number; // %
  lfhfRatio: number;
  sd1: number; // Poincaré SD1
  sd2: number; // Poincaré SD2
  rrIntervals: number[]; // R-R intervals in ms
  poincareData: { rr: number; rrNext: number }[];
}

/**
 * Generates an ECG waveform based on patient type, heart rate, and noise level.
 * Simulates a continuous signal at 250 Hz for 6 seconds (1500 points).
 */
export function generateECGWaveform(
  sampleType: 'normal' | 'low-voltage' | 'tachycardia' | 'flat-hrv',
  heartRate: number,
  noiseLevel: number
): { data: ECGDataPoint[]; peaksCount: number } {
  const samplingRate = 250; // Hz
  const duration = 6; // seconds
  const totalSamples = samplingRate * duration;
  const data: ECGDataPoint[] = [];
  
  // Baseline heart rate and variability definition
  const baseBpm = heartRate;
  const isFlatHrv = sampleType === 'flat-hrv' || baseBpm >= 90; // high heart rate / severe CAN has flat HRV
  const hrvMagnitude = isFlatHrv ? 10 : 75; // variability in ms
  
  // Create R-R intervals for the duration of the signal
  const rrIntervals: number[] = [];
  let elapsedSeconds = 0;
  
  while (elapsedSeconds < duration + 1) {
    // Add heart rate variability modulated by breathing simulation (Respiratory Sinus Arrhythmia)
    const breathingCycle = Math.sin(2 * Math.PI * elapsedSeconds / 4); // 4-second breathing cycle
    const variation = breathingCycle * hrvMagnitude * (0.8 + 0.4 * Math.random());
    const currentRr = (60000 / baseBpm) + variation; // RR interval in ms
    rrIntervals.push(currentRr);
    elapsedSeconds += currentRr / 1000;
  }
  
  // Construct the ECG signal from these RR intervals
  let currentBeatIndex = 0;
  let beatElapsedSamples = 0;
  let peaksCount = 0;
  
  // High-frequency noise components
  const hfNoiseFreq1 = 50; // 50 Hz powerline noise
  const hfNoiseFreq2 = 75; // EMG noise
  // Low-frequency baseline wander
  const lfNoiseFreq = 0.25; // 0.25 Hz breathing wander
  
  for (let i = 0; i < totalSamples; i++) {
    const time = i / samplingRate;
    const currentRrSamples = Math.round((rrIntervals[currentBeatIndex] / 1000) * samplingRate);
    
    // Calculate progress within current heartbeat (0 to 1)
    const phase = beatElapsedSamples / currentRrSamples;
    
    // Model clean ECG waveform elements using gaussian-like segments
    let ecgValue = 0;
    
    // ECG Amplitude scaling
    const ampScale = sampleType === 'low-voltage' ? 0.45 : 1.0;
    
    // Waveform phases: P, Q, R, S, T
    if (phase >= 0.05 && phase < 0.15) {
      // P wave
      const pPhase = (phase - 0.05) / 0.10;
      ecgValue += 0.12 * ampScale * Math.sin(pPhase * Math.PI);
    } else if (phase >= 0.18 && phase < 0.21) {
      // Q wave
      const qPhase = (phase - 0.18) / 0.03;
      ecgValue -= 0.15 * ampScale * Math.sin(qPhase * Math.PI);
    } else if (phase >= 0.21 && phase < 0.25) {
      // R wave (QRS complex peak)
      const rPhase = (phase - 0.21) / 0.04;
      ecgValue += 1.3 * ampScale * Math.sin(rPhase * Math.PI);
    } else if (phase >= 0.25 && phase < 0.28) {
      // S wave
      const sPhase = (phase - 0.25) / 0.03;
      ecgValue -= 0.3 * ampScale * Math.sin(sPhase * Math.PI);
    } else if (phase >= 0.38 && phase < 0.58) {
      // T wave
      const tPhase = (phase - 0.38) / 0.20;
      ecgValue += 0.35 * ampScale * Math.sin(tPhase * Math.PI);
    }
    
    // Check if it's the R-peak
    const isPeak = beatElapsedSamples === Math.round(0.23 * currentRrSamples);
    if (isPeak) {
      peaksCount++;
    }
    
    // Add noise based on noise level
    const noise = noiseLevel * (
      0.35 * Math.sin(2 * Math.PI * hfNoiseFreq1 * time) + 
      0.25 * Math.sin(2 * Math.PI * hfNoiseFreq2 * time) + 
      0.4 * (Math.random() - 0.5) +
      0.6 * Math.sin(2 * Math.PI * lfNoiseFreq * time) // Baseline wander
    );
    
    const rawVal = ecgValue + noise;
    // Simulated Bandpass filter (removes high-frequency noise & low-frequency baseline wander)
    const filteredVal = ecgValue + noiseLevel * 0.05 * (Math.random() - 0.5);
    
    data.push({
      time: parseFloat(time.toFixed(3)),
      raw: parseFloat(rawVal.toFixed(3)),
      filtered: parseFloat(filteredVal.toFixed(3)),
      isPeak
    });
    
    beatElapsedSamples++;
    if (beatElapsedSamples >= currentRrSamples) {
      beatElapsedSamples = 0;
      currentBeatIndex = (currentBeatIndex + 1) % rrIntervals.length;
    }
  }
  
  return { data, peaksCount };
}

/**
 * Calculates HRV parameters from standard clinical formulas.
 */
export function calculateHRVMetrics(
  sampleType: 'normal' | 'low-voltage' | 'tachycardia' | 'flat-hrv',
  baseHeartRate: number
): HRVMetrics {
  const isHealthy = sampleType === 'normal';
  const isEarly = sampleType === 'low-voltage'; // map this to early/mild
  const isSevere = sampleType === 'tachycardia' || sampleType === 'flat-hrv';
  
  // Establish standard R-R intervals (ms) with different variances
  let count = 50;
  let meanRR = 60000 / baseHeartRate;
  let sd = isHealthy ? 78 : isEarly ? 45 : isSevere ? 8 : 22; // SDNN
  let rmssdVal = isHealthy ? 62 : isEarly ? 34 : isSevere ? 6 : 16; // RMSSD
  
  const rrIntervals: number[] = [];
  
  for (let i = 0; i < count; i++) {
    // Generate correlated intervals using a simple autoregressive model
    const breathingShift = Math.sin(i / 3) * sd * 0.9;
    const randomVariation = (Math.random() - 0.5) * rmssdVal * 1.4;
    const rr = meanRR + breathingShift + randomVariation;
    rrIntervals.push(Math.round(rr));
  }
  
  // Re-calculate true metrics from the array
  const n = rrIntervals.length;
  const mean = rrIntervals.reduce((a, b) => a + b, 0) / n;
  const sdnn = Math.sqrt(rrIntervals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n);
  
  let diffSquaresSum = 0;
  let countNN50 = 0;
  for (let i = 0; i < n - 1; i++) {
    const diff = Math.abs(rrIntervals[i + 1] - rrIntervals[i]);
    diffSquaresSum += Math.pow(diff, 2);
    if (diff > 50) countNN50++;
  }
  const rmssd = Math.sqrt(diffSquaresSum / (n - 1));
  const pnn50 = (countNN50 / (n - 1)) * 100;
  
  // LF/HF ratio (Low frequency sympathetic, High frequency parasympathetic)
  // Healthy: balanced (~1.5). Severe CAN: high or flat (e.g. 3.5 or undefined, sympathetic dominance/fixed)
  const lfhfRatio = isHealthy ? 1.4 : isEarly ? 2.1 : isSevere ? 3.8 : 2.8;
  
  // Poincaré Plot points and SD1, SD2 calculation
  // SD1 = standard deviation of perpendicular distance to identity line (short term)
  // SD2 = standard deviation of distance along identity line (long term)
  const sd1 = rmssd / Math.sqrt(2);
  const sd2 = Math.sqrt(2 * Math.pow(sdnn, 2) - Math.pow(sd1, 2));
  
  const poincareData = [];
  for (let i = 0; i < n - 1; i++) {
    poincareData.push({
      rr: rrIntervals[i],
      rrNext: rrIntervals[i + 1]
    });
  }
  
  return {
    sdnn: Math.round(sdnn),
    rmssd: Math.round(rmssd),
    pnn50: parseFloat(pnn50.toFixed(1)),
    lfhfRatio: parseFloat(lfhfRatio.toFixed(2)),
    sd1: Math.round(sd1),
    sd2: Math.round(sd2),
    rrIntervals,
    poincareData
  };
}
