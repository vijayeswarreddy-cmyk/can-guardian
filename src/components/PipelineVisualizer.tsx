import React, { useMemo } from 'react';
import { 
  ArrowRight, 
  Database, 
  Cpu, 
  Layers, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { PatientData } from '../utils/samplePatients';
import { runPredictionPipeline } from '../utils/predictionEngine';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

interface PipelineVisualizerProps {
  patient: PatientData;
}

const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({ patient }) => {
  const result = runPredictionPipeline(patient);

  const attentionData = useMemo(() => {
    return [
      { name: 'ECG (ResNet)', weight: result.modalityWeights.ecg, color: '#f43f5e' },
      { name: 'HRV (Transformer)', weight: result.modalityWeights.hrv, color: '#3b82f6' },
      { name: 'Clinical (XGBoost)', weight: result.modalityWeights.clinical, color: '#10b981' },
      { name: 'Lifestyle (MLP)', weight: result.modalityWeights.lifestyle, color: '#8b5cf6' }
    ];
  }, [result.modalityWeights]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Model Pipeline Architecture</h2>
        <p className="text-slate-500 text-sm">Interactive visualization of multi-modal features, signal encoders, quality checker, and attention fusion.</p>
      </div>

      {/* Main flow architecture */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-800 text-base mb-6">Cross-Modal Neural Net Flow</h3>
        
        {/* Flowchart container */}
        <div className="flex flex-col gap-8 xl:gap-0 xl:flex-row xl:items-center xl:justify-between">
          
          {/* Col 1: Raw Modalities */}
          <div className="flex flex-col gap-3 min-w-[200px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">1. Input Modalities</span>
            
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-3">
              <Database size={16} className="text-rose-500" />
              <div>
                <span className="text-xs font-bold text-slate-700 block">ECG Signal</span>
                <span className="text-[10px] text-slate-400">Time-series voltage</span>
              </div>
            </div>
            
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-3">
              <Database size={16} className="text-blue-500" />
              <div>
                <span className="text-xs font-bold text-slate-700 block">HRV Intervals</span>
                <span className="text-[10px] text-slate-400">R-R series (ms)</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-3">
              <Database size={16} className="text-emerald-500" />
              <div>
                <span className="text-xs font-bold text-slate-700 block">Clinical Core</span>
                <span className="text-[10px] text-slate-400">HbA1c, BP, Vitals</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center gap-3">
              <Database size={16} className="text-purple-500" />
              <div>
                <span className="text-xs font-bold text-slate-700 block">Lifestyle Vitals</span>
                <span className="text-[10px] text-slate-400">Diet, Sleep, Stress</span>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden xl:flex items-center text-slate-350"><ArrowRight size={24} /></div>

          {/* Col 2: Feature Encoders */}
          <div className="flex flex-col gap-3 min-w-[200px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">2. Modality Encoders</span>
            
            <div className="border border-rose-100 bg-rose-50/50 rounded-2xl p-3 text-center">
              <Cpu size={16} className="text-rose-500 mx-auto mb-1" />
              <span className="text-xs font-bold text-rose-900 block">1D ResNet CNN</span>
              <span className="text-[9px] text-rose-500">Spatial morphology features</span>
            </div>

            <div className="border border-blue-100 bg-blue-50/50 rounded-2xl p-3 text-center">
              <Cpu size={16} className="text-blue-500 mx-auto mb-1" />
              <span className="text-xs font-bold text-blue-900 block">Transformer Encoder</span>
              <span className="text-[9px] text-blue-500">Temporal context & SDNN</span>
            </div>

            <div className="border border-emerald-100 bg-emerald-50/50 rounded-2xl p-3 text-center">
              <Cpu size={16} className="text-emerald-500 mx-auto mb-1" />
              <span className="text-xs font-bold text-emerald-900 block">XGBoost Classifier</span>
              <span className="text-[9px] text-emerald-500">Clinical decision trees</span>
            </div>

            <div className="border border-purple-100 bg-purple-50/50 rounded-2xl p-3 text-center">
              <Cpu size={16} className="text-purple-500 mx-auto mb-1" />
              <span className="text-xs font-bold text-purple-900 block">Embedding + MLP</span>
              <span className="text-[9px] text-purple-500">Category categorical mapping</span>
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden xl:flex items-center text-slate-350"><ArrowRight size={24} /></div>

          {/* Col 3: Quality Check & Attention Fusion */}
          <div className="flex flex-col gap-4 min-w-[240px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">3. Quality Gate & Attention Fusion</span>
            
            {/* Quality Checker Node */}
            <div className="border border-slate-200 bg-slate-50 rounded-2xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> Data Quality check
                </span>
                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded">
                  {result.reliabilityScore}% Reliability
                </span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed">
                Computes SNR on ECG signal. If noise is detected, attenuation weights are dynamically reduced on the ECG branch.
              </p>
            </div>

            {/* Fusion Node */}
            <div className="border border-indigo-200 bg-indigo-50/40 rounded-2xl p-4">
              <span className="text-xs font-bold text-indigo-950 flex items-center gap-1.5 mb-2">
                <Layers size={14} className="text-indigo-600" /> Cross-Modal Attention Fusion
              </span>
              <div className="h-28 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attentionData} layout="vertical" margin={{ top: 0, right: 10, left: -25, bottom: 0 }}>
                    <XAxis type="number" domain={[0, 0.5]} hide />
                    <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={8} tickLine={false} axisLine={false} />
                    <Bar dataKey="weight" radius={[0, 4, 4, 0]} barSize={10}>
                      {attentionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <span className="text-[8px] text-indigo-400 block text-right mt-1 font-semibold">Weights dynamically recalculated</span>
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden xl:flex items-center text-slate-350"><ArrowRight size={24} /></div>

          {/* Col 4: Fused Classifier & Output */}
          <div className="flex flex-col gap-4 min-w-[200px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">4. Classifier Output</span>
            
            <div className="border border-indigo-600 bg-indigo-900 text-white rounded-3xl p-5 text-center shadow-lg shadow-indigo-950/20">
              <Cpu size={24} className="mx-auto mb-2 text-indigo-300" />
              <span className="text-xs font-semibold text-indigo-200 block">Classifier Stage</span>
              <h4 className="font-bold text-sm text-indigo-100">Temporal Transformer</h4>
              <div className="my-3 border-t border-indigo-800 pt-3">
                <span className="text-[10px] text-indigo-300 block uppercase tracking-widest font-bold">Prediction Result</span>
                <span className="text-lg font-black text-amber-300 mt-1 block uppercase">{result.stage}</span>
              </div>
              <p className="text-[8px] text-indigo-300 leading-tight">
                Confidence intervals generated via 50 Monte Carlo runs with dropout probability $p=0.2$.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Dynamic Weight Redistribution Analysis */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-800 text-base mb-2">Attention Weights Real-Time Analysis</h3>
        <p className="text-slate-400 text-xs mb-4">Understanding how the fusion weights react to raw sensor signal artifacts</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <AlertCircle size={15} className="text-blue-500" /> Dynamic Weighting Rationale
            </div>
            <p>
              In a static fusion model, a noisy ECG stream corrupts the entire patient classification.
            </p>
            <p>
              CAN-GUARDIAN resolves this using a **Data Quality Gate** which scales down the ECG branch weight (w_ECG) proportional to the signal-to-noise ratio:
            </p>
            <div className="bg-slate-150 p-2.5 rounded-xl font-mono text-[10px] text-slate-700 text-center">
              w_ecg = base_ecg * (1 - noise_level * 0.8)
            </div>
            <p>
              The remaining attention weight is redistributed among the healthy modalities, preserving accuracy.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider">Modality Weight Assignments for {patient.name}</h4>
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-rose-600">ECG Channel (1D ResNet)</span>
                  <span className="font-bold text-slate-700">{(result.modalityWeights.ecg * 100).toFixed(1)}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: `${result.modalityWeights.ecg * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-blue-600">HRV Channel (Transformer)</span>
                  <span className="font-bold text-slate-700">{(result.modalityWeights.hrv * 100).toFixed(1)}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${result.modalityWeights.hrv * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-emerald-600">Clinical Parameters (XGBoost)</span>
                  <span className="font-bold text-slate-700">{(result.modalityWeights.clinical * 100).toFixed(1)}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${result.modalityWeights.clinical * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-purple-600">Lifestyle Profiles (MLP)</span>
                  <span className="font-bold text-slate-700">{(result.modalityWeights.lifestyle * 100).toFixed(1)}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: `${result.modalityWeights.lifestyle * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PipelineVisualizer;
