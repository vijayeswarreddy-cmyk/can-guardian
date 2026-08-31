import React from 'react';
import { 
  AlertTriangle, 
  Activity, 
  Percent, 
  Heart, 
  BadgeCheck,
  TrendingUp,
  Sliders
} from 'lucide-react';
import { PatientData } from '../utils/samplePatients';
import { runPredictionPipeline } from '../utils/predictionEngine';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface DashboardProps {
  patient: PatientData;
  onNavigateToXAI: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ patient, onNavigateToXAI }) => {
  const result = runPredictionPipeline(patient);

  // Map stage to styling colors
  const stageColors = {
    Healthy: { text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', bgDark: 'bg-emerald-600' },
    Early: { text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', bgDark: 'bg-blue-600' },
    Mild: { text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', bgDark: 'bg-amber-500' },
    Moderate: { text: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', bgDark: 'bg-orange-600' },
    Severe: { text: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200', bgDark: 'bg-rose-600' }
  }[result.stage];

  // Map Ewing test values to categories (Normal, Borderline, Abnormal)
  const getEwingStatus = (test: string, val: number) => {
    if (test === 'valsalva') {
      return val >= 1.21 ? { label: 'Normal', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' } :
             val >= 1.11 ? { label: 'Borderline', color: 'text-amber-600 bg-amber-50 border-amber-200' } :
                           { label: 'Abnormal', color: 'text-rose-600 bg-rose-50 border-rose-200' };
    }
    if (test === 'db') {
      return val >= 15 ? { label: 'Normal', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' } :
             val >= 11 ? { label: 'Borderline', color: 'text-amber-600 bg-amber-50 border-amber-200' } :
                         { label: 'Abnormal', color: 'text-rose-600 bg-rose-50 border-rose-200' };
    }
    if (test === 'ortho') {
      return val <= 10 ? { label: 'Normal', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' } :
             val <= 29 ? { label: 'Borderline', color: 'text-amber-600 bg-amber-50 border-amber-200' } :
                         { label: 'Abnormal', color: 'text-rose-600 bg-rose-50 border-rose-200' };
    }
    // 30:15 ratio
    return val >= 1.04 ? { label: 'Normal', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' } :
           val >= 1.01 ? { label: 'Borderline', color: 'text-amber-600 bg-amber-50 border-amber-200' } :
                         { label: 'Abnormal', color: 'text-rose-600 bg-rose-50 border-rose-200' };
  };

  // Compile MC Dropout frequencies for chart
  const stageBins = { Healthy: 0, Early: 0, Mild: 0, Moderate: 0, Severe: 0 };
  result.mcSamples.forEach((val) => {
    if (val > 80) stageBins.Severe++;
    else if (val > 60) stageBins.Moderate++;
    else if (val > 40) stageBins.Mild++;
    else if (val > 20) stageBins.Early++;
    else stageBins.Healthy++;
  });

  const chartData = [
    { name: 'Healthy (0-20)', count: stageBins.Healthy, color: '#10b981' },
    { name: 'Early (21-40)', count: stageBins.Early, color: '#3b82f6' },
    { name: 'Mild (41-60)', count: stageBins.Mild, color: '#f59e0b' },
    { name: 'Moderate (61-80)', count: stageBins.Moderate, color: '#ea580c' },
    { name: 'Severe (81-100)', count: stageBins.Severe, color: '#f43f5e' }
  ];

  return (
    <div className="space-y-6">
      {/* Upper header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Cardiovascular Autonomic Assessment</h2>
          <p className="text-slate-500 text-sm">Patient overview and fused neural network prediction index.</p>
        </div>
        <button 
          onClick={onNavigateToXAI}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-2.5 px-4 rounded-xl text-sm transition-all duration-200 shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Sliders size={16} /> Run What-If Simulations
        </button>
      </div>

      {/* Warnings & Data Quality Flags */}
      {result.qualityIssues.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-amber-800">
          <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20} />
          <div>
            <h4 className="font-semibold text-sm">Data Quality Alerts</h4>
            <ul className="list-disc pl-5 text-xs mt-1 space-y-1 text-amber-700">
              {result.qualityIssues.map((issue, idx) => (
                <li key={idx}>{issue}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Grid of Results: Prediction Banner & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Prediction Gauge/Score Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">CAN Fused Index</span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-black text-slate-800">{result.riskScore}</span>
              <span className="text-slate-400 font-medium">/ 100</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Cross-modal attention weighted score</p>
          </div>

          <div className="my-6">
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className={`h-full ${stageColors.bgDark} transition-all duration-500`}
                style={{ width: `${result.riskScore}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1 px-1">
              <span>HEALTHY</span>
              <span>EARLY</span>
              <span>MILD</span>
              <span>MODERATE</span>
              <span>SEVERE</span>
            </div>
          </div>

          <div className={`border rounded-2xl p-4 ${stageColors.bg} ${stageColors.border} flex items-center justify-between`}>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Predicted Stage</span>
              <h3 className={`text-lg font-black ${stageColors.text}`}>{result.stage} CAN</h3>
            </div>
            <div className={`p-2 rounded-xl text-white ${stageColors.bgDark} font-bold text-xs`}>
              {result.stage}
            </div>
          </div>
        </div>

        {/* Reliability and Confidence level card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Prediction Reliability</span>
            <div className="flex items-center gap-3 mt-4">
              <BadgeCheck size={36} className="text-blue-500 shrink-0" />
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-800">{result.reliabilityScore}%</span>
                </div>
                <p className="text-xs text-slate-400">Signal SNR & input completeness score</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 my-4 pt-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ensemble Confidence</span>
            <div className="flex items-center gap-3 mt-4">
              <Activity size={36} className="text-indigo-500 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-xl font-bold ${
                    result.confidenceLevel === 'High' ? 'text-emerald-600' :
                    result.confidenceLevel === 'Medium' ? 'text-amber-500' : 'text-rose-500'
                  }`}>{result.confidenceLevel}</span>
                </div>
                <p className="text-xs text-slate-400">Monte Carlo Dropout convergence agreement</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 font-semibold text-slate-600 mb-1">
              <Percent size={14} className="text-blue-500" />
              What this means:
            </div>
            {result.confidenceLevel === 'High' ? (
              "Model predictions show solid agreement. This stage assignment is highly stable."
            ) : result.confidenceLevel === 'Medium' ? (
              "Model predictions show moderate variability. The clinical values sit near a stage boundary."
            ) : (
              "Low confidence. Significant model variance due to noisy raw ECG or conflicting Ewing tests."
            )}
          </div>
        </div>

        {/* Patient Vitals Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Physiological Baseline</span>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">HbA1c Glucose</span>
                <p className="text-lg font-black text-slate-700 mt-0.5">{patient.hba1c}%</p>
                <span className={`text-[10px] font-bold ${patient.hba1c > 6.5 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {patient.hba1c > 6.5 ? 'Diabetic' : 'Normal'}
                </span>
              </div>
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Blood Pressure</span>
                <p className="text-lg font-black text-slate-700 mt-0.5">{patient.systolicBP}/{patient.diastolicBP}</p>
                <span className="text-[10px] text-slate-400 font-semibold">mmHg</span>
              </div>
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Body Mass Index</span>
                <p className="text-lg font-black text-slate-700 mt-0.5">{patient.bmi}</p>
                <span className={`text-[10px] font-bold ${patient.bmi >= 30 ? 'text-rose-600' : patient.bmi >= 25 ? 'text-amber-500' : 'text-emerald-600'}`}>
                  {patient.bmi >= 30 ? 'Obese' : patient.bmi >= 25 ? 'Overweight' : 'Normal'}
                </span>
              </div>
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Resting HR</span>
                  <p className="text-lg font-black text-slate-700 mt-0.5 flex items-center gap-1">
                    <Heart size={16} className="text-red-500 animate-pulse shrink-0" /> {patient.heartRate}
                  </p>
                </div>
                <span className={`text-[10px] font-bold ${patient.heartRate > 90 ? 'text-rose-600' : 'text-slate-400'}`}>
                  {patient.heartRate > 90 ? 'Tachycardia' : 'Sinus Rhythm'}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400 flex items-center gap-1">
            <TrendingUp size={14} className="text-indigo-500" /> Vitals sync completed via continuous sensors.
          </div>
        </div>
      </div>

      {/* MC Dropout Bar Chart & Ewing Autonomic Battery Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MC Dropout Plot */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Monte Carlo Dropout Distribution</h3>
              <p className="text-slate-400 text-xs">Probabilistic risk frequency across 50 runs of neural networks</p>
            </div>
            <div className="text-[10px] font-bold bg-indigo-50 text-indigo-700 py-1 px-2 border border-indigo-150 rounded-full uppercase tracking-wider">
              Ensemble Spread
            </div>
          </div>
          <div className="h-60 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: '#94a3b8' }}
                  itemStyle={{ fontSize: '13px', fontWeight: 'bold' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="count" name="Runs" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ewing Cardiovascular Autonomic Battery */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Ewing Autonomic Battery</h3>
                <p className="text-slate-400 text-xs">Gold-standard clinical cardiovascular autonomic reflex tests</p>
              </div>
              <div className="text-[10px] font-bold bg-blue-50 text-blue-700 py-1 px-2 border border-blue-150 rounded-full uppercase tracking-wider">
                Ewing Battery
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Valsalva Ratio */}
              <div className="border border-slate-100 rounded-2xl p-4 flex flex-col justify-between bg-slate-50/50">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-semibold text-slate-500">Valsalva Ratio</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getEwingStatus('valsalva', patient.ewingValsalva).color}`}>
                    {getEwingStatus('valsalva', patient.ewingValsalva).label}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-black text-slate-700">{patient.ewingValsalva}</span>
                  <span className="text-[10px] text-slate-400">Ratio</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">HR variation during forced expiration (normal &gt;= 1.21)</p>
              </div>

              {/* Heart Rate Variation to Deep Breathing */}
              <div className="border border-slate-100 rounded-2xl p-4 flex flex-col justify-between bg-slate-50/50">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-semibold text-slate-500">Deep Breathing (E:I)</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getEwingStatus('db', patient.ewingDeepBreathing).color}`}>
                    {getEwingStatus('db', patient.ewingDeepBreathing).label}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-black text-slate-700">{patient.ewingDeepBreathing}</span>
                  <span className="text-[10px] text-slate-400">bpm</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Difference between max & min HR (normal &gt;= 15 bpm)</p>
              </div>

              {/* Orthostatic Hypotension (Systolic Drop) */}
              <div className="border border-slate-100 rounded-2xl p-4 flex flex-col justify-between bg-slate-50/50">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-semibold text-slate-500">Orthostatic BP Drop</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getEwingStatus('ortho', patient.ewingOrthostaticDrop).color}`}>
                    {getEwingStatus('ortho', patient.ewingOrthostaticDrop).label}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-black text-rose-600">-{patient.ewingOrthostaticDrop}</span>
                  <span className="text-[10px] text-slate-400">mmHg</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Systolic BP drop from lying to standing (normal &lt;= 10)</p>
              </div>

              {/* 30:15 Ratio */}
              <div className="border border-slate-100 rounded-2xl p-4 flex flex-col justify-between bg-slate-50/50">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-semibold text-slate-500">30:15 Ratio</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getEwingStatus('ratio3015', patient.ewing3015).color}`}>
                    {getEwingStatus('ratio3015', patient.ewing3015).label}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-black text-slate-700">{patient.ewing3015}</span>
                  <span className="text-[10px] text-slate-400">Ratio</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">HR ratio at 30th vs 15th beat after standing (normal &gt;= 1.04)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
