import React, { useMemo } from 'react';
import { 
  Heart, 
  Calendar, 
  Utensils, 
  Stethoscope, 
  TrendingDown, 
  CheckCircle 
} from 'lucide-react';
import { PatientData } from '../utils/samplePatients';
import { runPredictionPipeline } from '../utils/predictionEngine';

interface PersonalizedManagementProps {
  baselinePatient: PatientData;
  simulatedPatient: PatientData;
}

const PersonalizedManagement: React.FC<PersonalizedManagementProps> = ({ 
  baselinePatient, 
  simulatedPatient 
}) => {
  const baselineResult = useMemo(() => runPredictionPipeline(baselinePatient), [baselinePatient]);
  const simulatedResult = useMemo(() => runPredictionPipeline(simulatedPatient), [simulatedPatient]);

  const riskDelta = baselineResult.riskScore - simulatedResult.riskScore;
  const isImproved = riskDelta > 0;
  const isStageImproved = baselineResult.stage !== simulatedResult.stage && isImproved;

  // Retrieve care instructions matching the selected stage
  const carePlan = useMemo(() => {
    const stage = simulatedResult.stage;
    
    const plans = {
      Healthy: {
        lifestyle: [
          "Maintain current physical activity (at least 150 mins of moderate-to-vigorous exercise weekly).",
          "Continue a nutrient-rich Mediterranean or balanced diet low in refined sugars.",
          "Prioritize 7-8 hours of sleep to support restorative vagal tone."
        ],
        riskFactor: [
          "Keep HbA1c in the normal range (< 5.7%).",
          "Ensure resting BP remains under 120/80 mmHg."
        ],
        monitoring: [
          "Standard annual clinical checkups.",
          "Repeat baseline HRV and ECG screening annually for diabetic patients."
        ],
        referral: "No active referrals required. Continue primary preventative care."
      },
      Early: {
        lifestyle: [
          "Introduce structured aerobic workouts (e.g. brisk walking, cycling) 3-4 times a week.",
          "Restrict simple sugars and fast-digesting carbohydrates to smooth out glucose spikes.",
          "Employ stress reduction routines (meditation, breathwork) to support autonomic stability."
        ],
        riskFactor: [
          "Target HbA1c < 6.5% through diet and initial metformin therapy if prescribed.",
          "Keep BP strictly under 130/80 mmHg."
        ],
        monitoring: [
          "Monitor resting heart rate morning trends (looking for fixed elevations).",
          "Repeat the Ewing Autonomic Reflex battery in 12 months."
        ],
        referral: "Consult with a diabetologist/endocrinologist for glycemic target optimization."
      },
      Mild: {
        lifestyle: [
          "Avoid prolonged sitting; implement 5-minute movement breaks every hour.",
          "Adopt a low glycemic load diet to decrease diabetic neuropathy progression.",
          "Moderate caffeine intake to prevent autonomic pulse fluctuations."
        ],
        riskFactor: [
          "Achieve strict glycemic control (target HbA1c < 6.5% or personalized threshold).",
          "Initiate ACE inhibitors or ARBs if hypertensive to protect renal and microvascular channels."
        ],
        monitoring: [
          "Run quarterly HbA1c checks.",
          "Perform semiannual office-based orthostatic BP tests (measure drop upon standing)."
        ],
        referral: "Refer to an Endocrinologist for advanced diabetes coaching, and screen for peripheral neuropathy."
      },
      Moderate: {
        lifestyle: [
          "Execute cautious exercise: prefer recumbent cycling or rowing (reduces syncope/dizziness risk).",
          "Increase fluid intake (2-2.5L daily) and support sodium intake under medical guidance if orthostatic drops are symptomatic.",
          "Sleep with head of bed elevated by 10-15 degrees to minimize supine hypertension."
        ],
        riskFactor: [
          "Careful management of orthostatic hypotension: avoid rapid posture changes.",
          "Target blood pressure of 130-140/80 mmHg supine; avoid aggressive BP drops that induce standing dizziness."
        ],
        monitoring: [
          "Continuous Glucose Monitoring (CGM) strongly recommended.",
          "Perform Ewing battery checkups every 6 months to track sympathetic progression."
        ],
        referral: "Refer to a Cardiologist to rule out silent myocardial ischemia (common in autonomic neuropathy) and a Neurologist."
      },
      Severe: {
        lifestyle: [
          "Strictly avoid sudden standing. Perform lower-limb muscle tensing (physical counter-maneuvers) before rising.",
          "Wear waist-high compression stockings (20-30 mmHg) to prevent venous blood pooling in lower extremities.",
          "Eat small, frequent low-carb meals to prevent postprandial hypotension (blood pooling in abdomen)."
        ],
        riskFactor: [
          "Pharmacotherapy for orthostatic hypotension: discuss Midodrine, Fludrocortisone, or Droxidopa with physician.",
          "Focus glycemic control on avoiding hypoglycemia (hypoglycemia unawareness is highly prevalent in severe CAN)."
        ],
        monitoring: [
          "Daily home blood pressure monitoring in supine, sitting, and standing positions.",
          "Semiannual comprehensive diabetic foot examinations and cardiac checks."
        ],
        referral: "Urgent Autonomic Specialist or Neuro-cardiologist consultation. Immediate diabetic neuropathic specialist referral."
      }
    };

    return plans[stage];
  }, [simulatedResult.stage]);

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Personalized Risk Management</h2>
        <p className="text-slate-500 text-sm">Targeted clinical workflows, lifestyle interventions, and follow-up guidance.</p>
      </div>

      {/* Counterfactual What-If Report Comparison Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-800 text-base mb-4">What-If Intervention Assessment</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Baseline vs Simulated stage comparison */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 min-w-[140px] flex-1">
                <span className="text-[10px] font-bold text-slate-450 block uppercase tracking-wider">Baseline Status</span>
                <span className="text-lg font-black text-slate-700 uppercase">{baselineResult.stage} CAN</span>
                <span className="text-xs text-slate-450 block mt-1">Risk index: {baselineResult.riskScore}/100</span>
              </div>
              
              <div className="hidden sm:block text-slate-350 font-bold text-xl">➔</div>

              <div className="bg-blue-50 border border-blue-150 rounded-2xl p-4 min-w-[140px] flex-1">
                <span className="text-[10px] font-bold text-blue-500 block uppercase tracking-wider">Simulated Intervention</span>
                <span className="text-lg font-black text-blue-700 uppercase">{simulatedResult.stage} CAN</span>
                <span className="text-xs text-blue-500 block mt-1">Risk index: {simulatedResult.riskScore}/100</span>
              </div>
            </div>
          </div>

          {/* Results Badge */}
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 text-center flex flex-col justify-center items-center h-full">
            {riskDelta === 0 ? (
              <div className="text-slate-500">
                <p className="text-sm font-semibold">No Changes Detected</p>
                <p className="text-[10px] text-slate-400 mt-1">Adjust parameters in the SHAP & What-If panel to simulate lifestyle changes.</p>
              </div>
            ) : isImproved ? (
              <div className="text-emerald-700 space-y-1">
                <TrendingDown className="mx-auto text-emerald-500 animate-bounce" size={24} />
                <p className="text-sm font-black">Risk Reduced by {riskDelta}%</p>
                {isStageImproved ? (
                  <span className="inline-block text-[9px] font-black bg-emerald-100 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full uppercase">
                    Stage Improved!
                  </span>
                ) : (
                  <p className="text-[10px] text-emerald-600">Autonomic stress decreased.</p>
                )}
              </div>
            ) : (
              <div className="text-rose-700 space-y-1">
                <p className="text-sm font-black">Risk Increased by {Math.abs(riskDelta)}%</p>
                <p className="text-[10px] text-rose-500">Autonomic strain is elevated.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Care Plan Action Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Lifestyle card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
              <Utensils size={18} />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Lifestyle Interventions</h3>
          </div>
          <ul className="space-y-3">
            {carePlan.lifestyle.map((item, idx) => (
              <li key={idx} className="flex gap-2.5 items-start text-xs text-slate-600 leading-relaxed">
                <CheckCircle size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Risk factors card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-rose-50 rounded-xl text-rose-600 border border-rose-100">
              <Heart size={18} />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Risk Factor Management</h3>
          </div>
          <ul className="space-y-3">
            {carePlan.riskFactor.map((item, idx) => (
              <li key={idx} className="flex gap-2.5 items-start text-xs text-slate-600 leading-relaxed">
                <CheckCircle size={14} className="text-rose-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Monitoring & Clinical follow up */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 rounded-xl text-blue-600 border border-blue-100">
              <Calendar size={18} />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Clinical Monitoring</h3>
          </div>
          <ul className="space-y-3">
            {carePlan.monitoring.map((item, idx) => (
              <li key={idx} className="flex gap-2.5 items-start text-xs text-slate-600 leading-relaxed">
                <CheckCircle size={14} className="text-blue-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          
          <div className="border-t border-slate-100 pt-4 mt-2">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-widest mb-1.5 flex items-center gap-1">
              <Stethoscope size={12} className="text-indigo-500" /> Specialist Referral
            </span>
            <p className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-100 p-3 rounded-2xl leading-relaxed">
              {carePlan.referral}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PersonalizedManagement;
