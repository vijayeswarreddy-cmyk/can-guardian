import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  Settings, 
  HelpCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { PatientData } from '../utils/samplePatients';
import { generateECGWaveform, calculateHRVMetrics } from '../utils/ecgGenerator';
import { 
  LineChart, 
  Line, 
  ScatterChart, 
  Scatter,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

interface SignalAnalysisProps {
  patient: PatientData;
}

const SignalAnalysis: React.FC<SignalAnalysisProps> = ({ patient }) => {
  const [showRaw, setShowRaw] = useState<boolean>(true);
  const [showFiltered, setShowFiltered] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'ecg' | 'poincare' | 'metrics'>('ecg');

  // Generate ECG waveforms
  const ecgResult = useMemo(() => {
    return generateECGWaveform(patient.ecgSampleType, patient.heartRate, patient.noiseLevel);
  }, [patient.ecgSampleType, patient.heartRate, patient.noiseLevel]);

  // Calculate HRV parameters
  const hrvResult = useMemo(() => {
    return calculateHRVMetrics(patient.ecgSampleType, patient.heartRate);
  }, [patient.ecgSampleType, patient.heartRate]);

  // Slice ECG data points to show first 2.5 seconds (625 points) to ensure high visibility of waves
  const ecgDisplayData = useMemo(() => {
    return ecgResult.data.slice(0, 625);
  }, [ecgResult.data]);

  // Poincaré scatter points formatted for Recharts
  const poincarePoints = useMemo(() => {
    return hrvResult.poincareData.map((pt, idx) => ({
      x: pt.rr,
      y: pt.rrNext,
      id: idx
    }));
  }, [hrvResult.poincareData]);

  // Custom tooltips
  const ECGTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1e293b] p-3 rounded-xl border border-slate-700 text-xs text-white shadow-lg">
          <p className="font-semibold text-slate-400">Time: {payload[0].payload.time}s</p>
          {showRaw && <p className="text-amber-400">Raw Signal: {payload[0].payload.raw} mV</p>}
          {showFiltered && <p className="text-emerald-400">Filtered: {payload[0].payload.filtered} mV</p>}
          {payload[0].payload.isPeak && <p className="text-red-500 font-bold mt-1">★ R-Peak Detected</p>}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigators */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Biological Signal Processing</h2>
          <p className="text-slate-500 text-sm">Interactive visualization of patient ECG denoising, R-peak extraction, and HRV Poincaré mapping.</p>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-sm font-semibold shrink-0">
          <button 
            onClick={() => setActiveTab('ecg')}
            className={`px-4 py-2 rounded-lg cursor-pointer ${activeTab === 'ecg' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800'}`}
          >
            ECG Denoising
          </button>
          <button 
            onClick={() => setActiveTab('poincare')}
            className={`px-4 py-2 rounded-lg cursor-pointer ${activeTab === 'poincare' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Poincaré Plot
          </button>
          <button 
            onClick={() => setActiveTab('metrics')}
            className={`px-4 py-2 rounded-lg cursor-pointer ${activeTab === 'metrics' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-800'}`}
          >
            HRV Parameters
          </button>
        </div>
      </div>

      {/* ECG Denoising Tab */}
      {activeTab === 'ecg' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Signal Control Panel */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between lg:col-span-1">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Settings size={18} className="text-blue-500" />
                <h3 className="font-bold text-slate-800">Processing Controls</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-6">
                Toggle channels to observe raw vs preprocessed ECG signals. Preprocessing applies a 0.5-40Hz Bandpass filter to remove powerline noise and baseline wander.
              </p>

              <div className="space-y-4">
                {/* Raw Signal Toggle */}
                <button 
                  onClick={() => setShowRaw(!showRaw)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-sm font-bold transition-all cursor-pointer ${
                    showRaw 
                      ? 'border-amber-200 bg-amber-50/50 text-amber-800' 
                      : 'border-slate-100 bg-slate-50 text-slate-400'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${showRaw ? 'bg-amber-500' : 'bg-slate-300'}`}></span>
                    Raw Sensor Signal
                  </span>
                  {showRaw ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>

                {/* Filtered Signal Toggle */}
                <button 
                  onClick={() => setShowFiltered(!showFiltered)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-sm font-bold transition-all cursor-pointer ${
                    showFiltered 
                      ? 'border-emerald-200 bg-emerald-50/50 text-emerald-800' 
                      : 'border-slate-100 bg-slate-50 text-slate-400'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${showFiltered ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                    Filtered (Bandpass)
                  </span>
                  {showFiltered ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Signal Stats</span>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <span className="text-[9px] font-semibold text-slate-400 block uppercase">Signal SNR</span>
                  <span className="text-lg font-black text-slate-700">
                    {patient.noiseLevel > 0.3 ? '12.4' : patient.noiseLevel > 0.1 ? '24.2' : '38.6'} dB
                  </span>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <span className="text-[9px] font-semibold text-slate-400 block uppercase">R-Peaks</span>
                  <span className="text-lg font-black text-slate-700">{ecgResult.peaksCount} beats</span>
                </div>
              </div>
            </div>
          </div>

          {/* Signal Graph */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm lg:col-span-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">ECG Signal Trace (2.5 Seconds)</h3>
                  <p className="text-slate-400 text-xs">Simulated live trace at 250Hz sampling frequency</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold bg-slate-50 border border-slate-100 py-1 px-3.5 rounded-full">
                  <Activity size={14} className="text-red-500 animate-pulse" /> Live Feed
                </div>
              </div>

              <div className="h-80 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ecgDisplayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} label={{ value: 'Time (seconds)', position: 'insideBottomRight', offset: -10, fill: '#64748b', fontSize: 10 }} />
                    <YAxis domain={[-1.2, 1.8]} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} label={{ value: 'Amplitude (mV)', angle: -90, position: 'insideLeft', offset: 10, fill: '#64748b', fontSize: 10 }} />
                    <Tooltip content={<ECGTooltip />} />
                    
                    {showRaw && (
                      <Line 
                        type="monotone" 
                        dataKey="raw" 
                        stroke="#f59e0b" 
                        strokeWidth={1}
                        dot={false}
                        activeDot={false}
                        animationDuration={300}
                      />
                    )}
                    {showFiltered && (
                      <Line 
                        type="monotone" 
                        dataKey="filtered" 
                        stroke="#10b981" 
                        strokeWidth={1.5}
                        dot={false}
                        activeDot={false}
                        animationDuration={300}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="mt-4 bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-500 flex gap-2">
              <HelpCircle className="text-blue-500 shrink-0" size={16} />
              <span>
                <strong>Notice:</strong> 1D ResNet CNN operates on the <strong>Filtered (Bandpass)</strong> signal. High SNR improves feature extraction reliability.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Poincaré Plot Tab */}
      {activeTab === 'poincare' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Diagnostic Box */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm lg:col-span-1 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-base mb-2">Poincaré Diagnostics</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-6">
                {"A Poincaré plot graphs each R-R interval against the next (RR_i vs RR_i+1). The shape maps heart rate variability."}
              </p>

              <div className="space-y-4">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">SD1 (Short-term HRV)</span>
                  <span className="text-2xl font-black text-slate-700">{hrvResult.sd1} ms</span>
                  <p className="text-[10px] text-slate-400 mt-1">Width of ellipse (parasympathetic tone)</p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">SD2 (Long-term HRV)</span>
                  <span className="text-2xl font-black text-slate-700">{hrvResult.sd2} ms</span>
                  <p className="text-[10px] text-slate-400 mt-1">Length of ellipse (total sympathetic/parasympathetic baroreflex)</p>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-500 space-y-2">
              <p className="font-semibold text-slate-700">Diagnostic Summary:</p>
              {patient.ecgSampleType === 'normal' ? (
                <p className="text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                  Healthy: Wide, elongated elliptical pattern. Indicates excellent cardiac responsiveness.
                </p>
              ) : patient.ecgSampleType === 'flat-hrv' || patient.ecgSampleType === 'tachycardia' ? (
                <p className="text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                  Autonomic Neuropathy: Extremely tight, point-like cluster on the diagonal. Indication of severe vagal withdrawal.
                </p>
              ) : (
                <p className="text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                  Early/Mild: Compressed ellipse. Shows emerging loss of short-term heart rate variations.
                </p>
              )}
            </div>
          </div>

          {/* Scatter Chart */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm lg:col-span-3 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-base mb-1">HRV Poincaré Plot</h3>
              <p className="text-slate-400 text-xs">Scatter distribution of sequential R-R intervals</p>

              <div className="h-80 w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis 
                      type="number" 
                      dataKey="x" 
                      name="RR_i" 
                      unit="ms" 
                      domain={[550, 1150]} 
                      stroke="#94a3b8" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false}
                      label={{ value: 'R-R Interval i (ms)', position: 'insideBottomRight', offset: -10, fill: '#64748b', fontSize: 10 }}
                    />
                    <YAxis 
                      type="number" 
                      dataKey="y" 
                      name="RR_{i+1}" 
                      unit="ms" 
                      domain={[550, 1150]} 
                      stroke="#94a3b8" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false}
                      label={{ value: 'R-R Interval i+1 (ms)', angle: -90, position: 'insideLeft', offset: 10, fill: '#64748b', fontSize: 10 }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                      itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    {/* Identity Line y=x representing zero variation */}
                    <ReferenceLine 
                      segment={[{ x: 550, y: 550 }, { x: 1150, y: 1150 }]} 
                      stroke="#cbd5e1" 
                      strokeDasharray="4 4"
                      label={{ value: 'Identity Line (y=x)', position: 'insideTopLeft', fill: '#94a3b8', fontSize: 9 }}
                    />
                    <Scatter 
                      name="R-R Pairs" 
                      data={poincarePoints} 
                      fill={
                        patient.ecgSampleType === 'normal' ? '#10b981' :
                        patient.ecgSampleType === 'low-voltage' ? '#3b82f6' : '#f43f5e'
                      } 
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="mt-4 bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-500">
              Note: The diagonal identity line represents perfect rhythm synchronization. Scatter points further from the line signify healthier parasympathetic vagal fluctuations.
            </div>
          </div>
        </div>
      )}

      {/* HRV Parameters Tab */}
      {activeTab === 'metrics' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="font-bold text-slate-800 text-base">Autonomic Signature Metrics</h3>
            <p className="text-slate-400 text-xs">Calculated parameters parsed by the Transformer Encoder module</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* SDNN */}
            <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 block uppercase">SDNN</span>
                <p className="text-3xl font-black text-slate-800 mt-1">{hrvResult.sdnn} ms</p>
                <p className="text-[10px] text-slate-400 mt-2">Standard deviation of all R-R intervals. Indicates total heart rate variability.</p>
              </div>
              <div className="mt-4">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  hrvResult.sdnn >= 50 ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
                  hrvResult.sdnn >= 30 ? 'text-amber-700 bg-amber-50 border-amber-200' :
                                         'text-rose-700 bg-rose-50 border-rose-200'
                }`}>
                  {hrvResult.sdnn >= 50 ? 'Healthy' : hrvResult.sdnn >= 30 ? 'Borderline' : 'Depressed'}
                </span>
              </div>
            </div>

            {/* RMSSD */}
            <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 block uppercase">RMSSD</span>
                <p className="text-3xl font-black text-slate-800 mt-1">{hrvResult.rmssd} ms</p>
                <p className="text-[10px] text-slate-400 mt-2">Root mean square of successive differences. Estimates high frequency parasympathetic input.</p>
              </div>
              <div className="mt-4">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  hrvResult.rmssd >= 35 ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
                  hrvResult.rmssd >= 20 ? 'text-amber-700 bg-amber-50 border-amber-200' :
                                         'text-rose-700 bg-rose-50 border-rose-200'
                }`}>
                  {hrvResult.rmssd >= 35 ? 'Healthy' : hrvResult.rmssd >= 20 ? 'Borderline' : 'Depressed'}
                </span>
              </div>
            </div>

            {/* pNN50 */}
            <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 block uppercase">pNN50</span>
                <p className="text-3xl font-black text-slate-800 mt-1">{hrvResult.pnn50} %</p>
                <p className="text-[10px] text-slate-400 mt-2">Percentage of successive interval differences exceeding 50ms. Indexes vagal tone.</p>
              </div>
              <div className="mt-4">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  hrvResult.pnn50 >= 10 ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
                  hrvResult.pnn50 >= 3 ? 'text-amber-700 bg-amber-50 border-amber-200' :
                                        'text-rose-700 bg-rose-50 border-rose-200'
                }`}>
                  {hrvResult.pnn50 >= 10 ? 'Healthy' : hrvResult.pnn50 >= 3 ? 'Borderline' : 'Depressed'}
                </span>
              </div>
            </div>

            {/* LF/HF Ratio */}
            <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 block uppercase">LF/HF Ratio</span>
                <p className="text-3xl font-black text-slate-800 mt-1">{hrvResult.lfhfRatio}</p>
                <p className="text-[10px] text-slate-400 mt-2">Ratio of low frequency to high frequency power. Measures sympathovagal balance.</p>
              </div>
              <div className="mt-4">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  hrvResult.lfhfRatio < 2.0 ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
                  hrvResult.lfhfRatio < 3.0 ? 'text-amber-700 bg-amber-50 border-amber-200' :
                                              'text-rose-700 bg-rose-50 border-rose-200'
                }`}>
                  {hrvResult.lfhfRatio < 2.0 ? 'Balanced' : hrvResult.lfhfRatio < 3.0 ? 'Mild Imbalance' : 'High Sympathetic Dominance'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignalAnalysis;
