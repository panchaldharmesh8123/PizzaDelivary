import React from 'react';
import { 
  ClipboardCheck, 
  Flame, 
  Bike, 
  CheckCircle2, 
  Clock, 
  AlertCircle 
} from 'lucide-react';

export default function OrderStatusStepper({ currentStatus, statusHistory = [] }) {
  const steps = [
    {
      key: 'Order Received',
      label: 'Order Received',
      description: 'Kitchen received your ticket & confirmed inventory.',
      icon: ClipboardCheck
    },
    {
      key: 'In Kitchen',
      label: 'In Kitchen',
      description: 'Artisan dough stretched, sauced, and woodfired in oven.',
      icon: Flame
    },
    {
      key: 'Sent to Delivery',
      label: 'Sent to Delivery',
      description: 'Hot box sealed; delivery rider is en route to your address.',
      icon: Bike
    },
    {
      key: 'Delivered',
      label: 'Delivered',
      description: 'Pies delivered fresh and steaming hot. Buon appetito!',
      icon: CheckCircle2
    }
  ];

  const getStatusIndex = (status) => {
    switch (status) {
      case 'Order Received': return 0;
      case 'In Kitchen': return 1;
      case 'Sent to Delivery': return 2;
      case 'Delivered': return 3;
      default: return 0;
    }
  };

  const currentIndex = getStatusIndex(currentStatus);
  const isCancelled = currentStatus === 'Cancelled';

  if (isCancelled) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-900">
        <AlertCircle className="w-10 h-10 text-rose-600 mx-auto mb-2" />
        <h4 className="font-display font-extrabold text-lg">Order Cancelled</h4>
        <p className="text-xs text-rose-700 mt-1">This order was cancelled by the store administrator.</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs">
      
      {/* Title & Estimated badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-stone-100">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
            Real-time Tracker
          </span>
          <h3 className="font-display font-extrabold text-xl text-stone-900 mt-1">
            Status: <span className="text-orange-600">{currentStatus}</span>
          </h3>
        </div>

        <div className="flex items-center gap-2 bg-stone-100 px-3 py-1.5 rounded-2xl text-xs font-bold text-stone-700">
          <Clock className="w-4 h-4 text-orange-600 animate-spin-slow" />
          <span>
            {currentStatus === 'Delivered' 
              ? 'Delivered' 
              : currentStatus === 'Sent to Delivery' 
                ? 'Estimated: ~10 mins' 
                : 'Estimated: ~25 mins'}
          </span>
        </div>
      </div>

      {/* Stepper Timeline */}
      <div className="relative">
        
        {/* Connecting Line */}
        <div className="hidden md:block absolute top-7 left-12 right-12 h-1 bg-stone-100 -z-0">
          <div 
            className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-700"
            style={{ width: `${(currentIndex / 3) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
          {steps.map((step, idx) => {
            const isCompleted = idx < currentIndex;
            const isCurrent = idx === currentIndex;
            const isUpcoming = idx > currentIndex;
            const Icon = step.icon;

            // Find history entry for this step if available
            const historyEntry = statusHistory.find(h => h.status === step.key);

            return (
              <div 
                key={step.key} 
                className={`flex md:flex-col items-start md:items-center text-left md:text-center gap-4 md:gap-3 transition-all ${
                  isUpcoming ? 'opacity-40' : 'opacity-100'
                }`}
              >
                {/* Step Circle */}
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-base shrink-0 shadow-md transition-all duration-500 ${
                  isCurrent
                    ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white ring-4 ring-orange-100 scale-110 shadow-orange-500/30'
                    : isCompleted
                      ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                      : 'bg-stone-100 text-stone-400'
                }`}>
                  <Icon className={`w-7 h-7 ${isCurrent ? 'animate-bounce-subtle' : ''}`} />
                </div>

                {/* Text Content */}
                <div className="min-w-0">
                  <h4 className={`text-sm font-black tracking-tight ${
                    isCurrent ? 'text-orange-600' : isCompleted ? 'text-stone-900' : 'text-stone-500'
                  }`}>
                    {step.label}
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed hidden sm:block">
                    {step.description}
                  </p>
                  {historyEntry && (
                    <span className="inline-block mt-1 text-[10px] font-mono text-stone-400 bg-stone-50 px-2 py-0.5 rounded">
                      {new Date(historyEntry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
