import React from 'react';
import {
  ClipboardCheck,
  Store,
  Package,
  UserCheck,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { ORDER_STEPS, ORDER_STATUS_INDEX } from '../utils/formatters';

const STEP_ICONS = {
  ORDER_PLACED: ClipboardCheck,
  PHARMACY_CONFIRMED: Store,
  PREPARING_ORDER: Package,
  PARTNER_ASSIGNED: UserCheck,
  OUT_FOR_DELIVERY: Truck,
  DELIVERED: CheckCircle2,
};

export function OrderStepper({ currentStatus }) {
  const currentIdx = ORDER_STATUS_INDEX[currentStatus] ?? 0;

  return (
    <div className="space-y-4">
      {ORDER_STEPS.map((step, index) => {
        const Icon = STEP_ICONS[step.key] || CheckCircle2;
        const isCompleted = index < currentIdx || currentStatus === 'DELIVERED';
        const isCurrent = index === currentIdx && currentStatus !== 'DELIVERED';

        return (
          <div key={step.key} className="flex items-start gap-4 relative">
            {index < ORDER_STEPS.length - 1 && (
              <div
                className={`absolute left-5 top-10 w-0.5 h-[calc(100%-8px)] ${
                  index < currentIdx ? 'bg-[#087C50]' : 'bg-emerald-100'
                }`}
              />
            )}

            <div
              className={`relative z-10 w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                isCompleted
                  ? 'bg-[#087C50] text-white shadow-sm'
                  : isCurrent
                  ? 'bg-[#E6F4EE] text-[#087C50] ring-4 ring-[#087C50]/15 border border-[#087C50]'
                  : 'bg-white text-slate-400 border border-emerald-100'
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>

            <div className="pt-1 pb-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4
                  className={`text-sm font-bold ${
                    isCompleted || isCurrent ? 'text-[#183D30]' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </h4>
                {isCurrent && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4EE] text-[#087C50]">
                    In Progress
                  </span>
                )}
                {isCompleted && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#087C50]">
                    Done
                  </span>
                )}
              </div>
              <p
                className={`text-xs mt-0.5 ${
                  isCompleted || isCurrent ? 'text-[#4B6B5F]' : 'text-slate-400'
                }`}
              >
                {step.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
