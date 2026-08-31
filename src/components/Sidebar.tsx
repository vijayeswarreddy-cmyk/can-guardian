import React from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Cpu, 
  BrainCircuit, 
  HeartHandshake, 
  Users 
} from 'lucide-react';
import { PatientData } from '../utils/samplePatients';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  patients: PatientData[];
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  patients,
  selectedPatientId,
  setSelectedPatientId
}) => {
  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  const menuItems = [
    { id: 'overview', name: 'Overview Dashboard', icon: ShieldAlert },
    { id: 'signal', name: 'ECG & HRV Signal', icon: Activity },
    { id: 'pipeline', name: 'ML Pipeline Architecture', icon: Cpu },
    { id: 'xai', name: 'SHAP & What-If Simulator', icon: BrainCircuit },
    { id: 'management', name: 'Personalized Care Plan', icon: HeartHandshake },
  ];

  return (
    <div className="w-80 bg-[#0b132b] text-white min-h-screen flex flex-col justify-between border-r border-slate-800">
      <div className="flex-1 flex flex-col p-6 overflow-y-auto">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-800">
          <div className="bg-red-500/25 p-2 rounded-xl text-red-500 border border-red-500/25">
            <ShieldAlert size={28} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-wide bg-gradient-to-r from-red-400 to-amber-300 bg-clip-text text-transparent">
              CAN-GUARDIAN
            </h1>
            <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Autonomic Neuropathy AI</p>
          </div>
        </div>

        {/* Patient Selection Dropdown */}
        <div className="mb-8">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Users size={12} /> Selected Patient
          </label>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Patient Quick Vitals */}
          <div className="mt-3 bg-slate-900/60 rounded-lg p-3 border border-slate-800 text-xs text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Age / Gender:</span>
              <span className="font-semibold text-slate-300">{selectedPatient.age}yo / {selectedPatient.gender}</span>
            </div>
            <div className="flex justify-between">
              <span>HbA1c Level:</span>
              <span className="font-semibold text-slate-300">{selectedPatient.hba1c}%</span>
            </div>
            <div className="flex justify-between">
              <span>Blood Pressure:</span>
              <span className="font-semibold text-slate-300">{selectedPatient.systolicBP}/{selectedPatient.diastolicBP} mmHg</span>
            </div>
            <div className="flex justify-between">
              <span>Resting HR:</span>
              <span className="font-semibold text-slate-300">{selectedPatient.heartRate} bpm</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="space-y-1.5 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 border text-left cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 border-blue-500 text-white font-semibold shadow-lg shadow-blue-500/20'
                    : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-white animate-pulse' : 'text-slate-400'} />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer information */}
      <div className="p-6 border-t border-slate-800 bg-[#090f1e]/80 text-[10px] text-slate-500 flex flex-col gap-1">
        <p className="font-medium text-slate-400">Clinical Decision Support Tool</p>
        <p>Vite + React 19 + Tailwind v4</p>
        <p>© 2026 Cardiovascular Autonomic Research Group</p>
      </div>
    </div>
  );
};

export default Sidebar;
