import { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SignalAnalysis from './components/SignalAnalysis';
import PipelineVisualizer from './components/PipelineVisualizer';
import XAIExplorer from './components/XAIExplorer';
import PersonalizedManagement from './components/PersonalizedManagement';
import { samplePatients, PatientData } from './utils/samplePatients';

function App() {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(samplePatients[0].id);
  const [currentTab, setCurrentTab] = useState<string>('overview');
  
  // Simulated patient state for running what-if counterfactual analyses
  const [simulatedPatient, setSimulatedPatient] = useState<PatientData>(samplePatients[0]);

  // Derive baseline patient profile
  const baselinePatient = useMemo(() => {
    return samplePatients.find(p => p.id === selectedPatientId) || samplePatients[0];
  }, [selectedPatientId]);

  // Synchronize simulated profile with selected patient baseline on dropdown change
  useEffect(() => {
    setSimulatedPatient({ ...baselinePatient });
  }, [baselinePatient]);

  // Check if simulated patient parameters deviate from baseline patient parameters
  const isModified = useMemo(() => {
    return JSON.stringify(simulatedPatient) !== JSON.stringify(baselinePatient);
  }, [simulatedPatient, baselinePatient]);

  // Reset simulated state back to original baseline profile
  const handleResetPatient = () => {
    setSimulatedPatient({ ...baselinePatient });
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        patients={samplePatients}
        selectedPatientId={selectedPatientId}
        setSelectedPatientId={setSelectedPatientId}
      />

      {/* Main Viewport */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-7xl mx-auto w-full">
        {/* Navigation Router */}
        <div className="animate-fadeIn transition-opacity duration-300">
          {currentTab === 'overview' && (
            <Dashboard 
              patient={simulatedPatient}
              onNavigateToXAI={() => setCurrentTab('xai')}
            />
          )}

          {currentTab === 'signal' && (
            <SignalAnalysis 
              patient={simulatedPatient}
            />
          )}

          {currentTab === 'pipeline' && (
            <PipelineVisualizer 
              patient={simulatedPatient}
            />
          )}

          {currentTab === 'xai' && (
            <XAIExplorer 
              patient={simulatedPatient}
              onUpdatePatient={setSimulatedPatient}
              onResetPatient={handleResetPatient}
              isModified={isModified}
            />
          )}

          {currentTab === 'management' && (
            <PersonalizedManagement 
              baselinePatient={baselinePatient}
              simulatedPatient={simulatedPatient}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
