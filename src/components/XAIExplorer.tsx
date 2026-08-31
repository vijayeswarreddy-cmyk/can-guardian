import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  ReferenceLine
} from 'recharts';
import { Sliders, RotateCcw, HelpCircle, Info } from 'lucide-react';
import { PatientData } from '../utils/samplePatients';
import { runPredictionPipeline } from '../utils/predictionEngine';

interface XAIExplorerProps {
  patient: PatientData;
  onUpdatePatient: (updated: PatientData) => void;
  onResetPatient: () => void;
  isModified: boolean;
}

const XAIExplorer: React.FC<XAIExplorerProps> = ({
  patient,
  onUpdatePatient,
  onResetPatient,
  isModified
}) => {
  const result = runPredictionPipeline(patient);

  // Formatting SHAP values for Recharts horizontal bar chart
  const shapChartData = useMemo(() => {
    return result.shapValues.map(item => ({
      name: item.name,
      value: item.value,
      description: item.description,
      fill: item.value >= 0 ? '#f43f5e' : '#10b981' // Red for risk increase, green for risk decrease
    }));
  }, [result.shapValues]);

  // Handle individual slider updates
  const handleSliderChange = (key: keyof PatientData, val: number | string) => {
    onUpdatePatient({
      ...patient,
      [key]: val
    });
  };

  const SHAPTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#1e293b] p-3.5 rounded-xl border border-slate-700 text-xs text-white max-w-xs shadow-lg">
          <p className="font-bold text-slate-350">{data.name}</p>
          <p className="mt-1 text-slate-400">{data.description}</p>
          <div className="mt-2 pt-2 border-t border-slate-800 flex justify-between font-bold">
            <span>Risk Attribution:</span>
            <span className={data.value >= 0 ? 'text-rose-450' : 'text-emerald-450'}>
              {data.value >= 0 ? `+${data.value}` : data.value} %
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Explainable AI & What-If Explorer</h2>
          <p className="text-slate-500 text-sm">Trace feature attributions via SHAP value mappings and run live counterfactual scenarios.</p>
        </div>
        {isModified && (
          <button 
            onClick={onResetPatient}
            className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-xl text-xs transition-all border border-slate-200 shadow-sm cursor-pointer"
          >
            <RotateCcw size={14} /> Reset to Baseline
          </button>
        )}
      </div>

      {/* Main Grid: Sliders vs SHAP */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        
        {/* Sliders Counterfactual Panel */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm xl:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Sliders size={18} className="text-blue-500" /> What-If Simulator
              </h3>
              {isModified && (
                <span className="text-[10px] font-bold bg-amber-50 border border-amber-250 text-amber-700 py-0.5 px-2 rounded-full uppercase tracking-wider">
                  Simulated
                </span>
              )}
            </div>

            <div className="space-y-5">
              {/* HbA1c */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-bold text-slate-600">HbA1c Level</span>
                  <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{patient.hba1c}%</span>
                </div>
                <input 
                  type="range" 
                  min="4.0" 
                  max="12.0" 
                  step="0.1"
                  value={patient.hba1c} 
                  onChange={(e) => handleSliderChange('hba1c', parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* BP Systolic */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-bold text-slate-600">Systolic Blood Pressure</span>
                  <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{patient.systolicBP} mmHg</span>
                </div>
                <input 
                  type="range" 
                  min="90" 
                  max="180" 
                  step="1"
                  value={patient.systolicBP} 
                  onChange={(e) => handleSliderChange('systolicBP', parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* Resting HR */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-bold text-slate-600">Resting Heart Rate</span>
                  <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{patient.heartRate} bpm</span>
                </div>
                <input 
                  type="range" 
                  min="50" 
                  max="120" 
                  step="1"
                  value={patient.heartRate} 
                  onChange={(e) => handleSliderChange('heartRate', parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* Ewing Tests Divider */}
              <div className="border-t border-slate-100 pt-4 mt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-4">Ewing Cardiovascular Reflexes</span>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* Valsalva */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-semibold text-slate-500">Valsalva Ratio</span>
                      <span className="font-bold text-slate-700">{patient.ewingValsalva}</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.95" 
                      max="1.70" 
                      step="0.01"
                      value={patient.ewingValsalva} 
                      onChange={(e) => handleSliderChange('ewingValsalva', parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* Deep Breathing */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-semibold text-slate-500">Deep Breathing</span>
                      <span className="font-bold text-slate-700">{patient.ewingDeepBreathing} bpm</span>
                    </div>
                    <input 
                      type="range" 
                      min="2" 
                      max="25" 
                      step="1"
                      value={patient.ewingDeepBreathing} 
                      onChange={(e) => handleSliderChange('ewingDeepBreathing', parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* Orthostatic Drop */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-semibold text-slate-500">Ortho BP Drop</span>
                      <span className="font-bold text-slate-700">{patient.ewingOrthostaticDrop} mmHg</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="40" 
                      step="1"
                      value={patient.ewingOrthostaticDrop} 
                      onChange={(e) => handleSliderChange('ewingOrthostaticDrop', parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  {/* 30:15 ratio */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="font-semibold text-slate-500">30:15 Ratio</span>
                      <span className="font-bold text-slate-700">{patient.ewing3015}</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.85" 
                      max="1.25" 
                      step="0.01"
                      value={patient.ewing3015} 
                      onChange={(e) => handleSliderChange('ewing3015', parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Lifestyle dropdowns */}
              <div className="border-t border-slate-100 pt-4 mt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Lifestyle & Noise Data</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Activity</label>
                    <select
                      value={patient.activity}
                      onChange={(e) => handleSliderChange('activity', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl py-1.5 px-2.5 text-xs focus:outline-none cursor-pointer font-bold"
                    >
                      <option value="Sedentary">Sedentary</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Active">Active</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Diet</label>
                    <select
                      value={patient.diet}
                      onChange={(e) => handleSliderChange('diet', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl py-1.5 px-2.5 text-xs focus:outline-none cursor-pointer font-bold"
                    >
                      <option value="Balanced">Balanced</option>
                      <option value="High-Carb">High Carbohydrates</option>
                      <option value="High-Sodium">High Sodium</option>
                      <option value="Mediterranean">Mediterranean</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">ECG Noise Level</label>
                    <input 
                      type="range" 
                      min="0.0" 
                      max="0.8" 
                      step="0.05"
                      value={patient.noiseLevel} 
                      onChange={(e) => handleSliderChange('noiseLevel', parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <span className="text-[9px] font-bold text-slate-400 block mt-1">Noise factor: {patient.noiseLevel}</span>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">ECG Waveshape</label>
                    <select
                      value={patient.ecgSampleType}
                      onChange={(e) => handleSliderChange('ecgSampleType', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl py-1.5 px-2.5 text-xs focus:outline-none cursor-pointer font-bold"
                    >
                      <option value="normal">Normal Rhythm</option>
                      <option value="low-voltage">Low Amplitude</option>
                      <option value="tachycardia">Tachycardia Rhythm</option>
                      <option value="flat-hrv">Flat HRV Pattern</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div className="mt-6 bg-blue-50 border border-blue-150 rounded-2xl p-4 flex gap-2.5 text-blue-800 text-xs">
            <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
            <div>
              <strong>Simulation Mode:</strong> Moving these sliders recalculates the XGBoost risk parameters, the Neural Network output score, and updates the resulting SHAP explanations in real-time.
            </div>
          </div>
        </div>

        {/* SHAP Values Output Panel */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm xl:col-span-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base">SHAP Feature Attribution</h3>
                <p className="text-slate-400 text-xs">Contributions of physiological inputs to the predicted CAN index</p>
              </div>
              <div className="text-[10px] font-bold bg-purple-50 text-purple-700 py-1 px-2 border border-purple-150 rounded-full uppercase tracking-wider">
                Explainable AI (SHAP)
              </div>
            </div>

            {/* Quick stats on SHAP target */}
            <div className="flex items-center gap-6 bg-slate-50 border border-slate-100 rounded-2xl p-3.5 mb-6 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold uppercase text-[9px]">Base Value (Average)</span>
                <span className="font-extrabold text-slate-650">40.0 %</span>
              </div>
              <div className="h-6 w-px bg-slate-200"></div>
              <div>
                <span className="text-slate-400 block font-semibold uppercase text-[9px]">SHAP Summed Fused Score</span>
                <span className="font-extrabold text-slate-800">{result.riskScore}%</span>
              </div>
              <div className="h-6 w-px bg-slate-200"></div>
              <div>
                <span className="text-slate-400 block font-semibold uppercase text-[9px]">Predicted Stage</span>
                <span className="font-black text-blue-600 block uppercase">{result.stage}</span>
              </div>
            </div>

            {/* SHAP Horizontal Bar Chart */}
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={shapChartData}
                  layout="vertical"
                  margin={{ top: 0, right: 20, left: 15, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis 
                    type="number" 
                    domain={[-35, 45]} 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    label={{ value: 'Risk Impact Percentage Change (%)', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 10 }}
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    stroke="#475569" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    width={110}
                  />
                  <Tooltip content={<SHAPTooltip />} cursor={{ fill: '#f8fafc' }} />
                  <ReferenceLine x={0} stroke="#94a3b8" strokeWidth={1.5} />
                  <Bar dataKey="value" name="SHAP Value" radius={[0, 4, 4, 0]} barSize={12}>
                    {shapChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4 flex items-center justify-between text-[11px] text-slate-450 font-semibold">
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-rose-500 rounded-full"></span> Red: Increases risk</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Green: Protects / decreases risk</span>
            <span className="flex items-center gap-1 text-slate-400"><HelpCircle size={12} /> SHAP (SHapley Additive exPlanations)</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default XAIExplorer;
