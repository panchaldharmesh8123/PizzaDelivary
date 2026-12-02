import React from 'react';
import { Check, CircleDot } from 'lucide-react';

export default function StepIndicator({ currentStep, setStep, isStepComplete }) {
  const steps = [
    { number: 1, title: 'Pizza Base', subtitle: '5 Crust Options' },
    { number: 2, title: 'Artisan Sauce', subtitle: '5 Gourmet Sauces' },
    { number: 3, title: 'Cheese Layer', subtitle: 'Melt Selection' },
    { number: 4, title: 'Vegetables', subtitle: 'Multiple Selection' },
  ];

  return (
    <div className="w-full bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 shadow-xs mb-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative">
        {steps.map((step) => {
          const isCurrent = currentStep === step.number;
          const isDone = isStepComplete(step.number);

          return (
            <button
              key={step.number}
              onClick={() => setStep(step.number)}
              className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                isCurrent 
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20' 
                  : isDone
                    ? 'bg-emerald-50 text-emerald-950 border border-emerald-200 hover:bg-emerald-100/70'
                    : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-transform ${
                isCurrent
                  ? 'bg-white text-orange-600 shadow-xs scale-105'
                  : isDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-200 text-stone-600'
              }`}>
                {isDone ? <Check className="w-4 h-4" /> : step.number}
              </div>
              <div className="min-w-0">
                <p className={`text-xs font-black uppercase tracking-wider truncate ${
                  isCurrent ? 'text-white' : isDone ? 'text-emerald-900' : 'text-stone-800'
                }`}>
                  {step.title}
                </p>
                <p className={`text-[11px] truncate ${
                  isCurrent ? 'text-white/80' : isDone ? 'text-emerald-700' : 'text-stone-400'
                }`}>
                  {step.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
