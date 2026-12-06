import React from 'react';
import { FileCheck2, ShieldCheck } from 'lucide-react';

export function PrescriptionBadge({ requiresPrescription, compact = false }) {
  if (requiresPrescription) {
    return (
      <span
        className={`inline-flex items-center gap-1 font-semibold rounded-full border border-amber-200 bg-amber-50 text-amber-800 ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
        title="Valid doctor prescription required & verified by pharmacist before dispatch"
      >
        <FileCheck2 className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        Rx Required
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-full border border-emerald-200 bg-emerald-50 text-[#087C50] ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <ShieldCheck className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      OTC / No Rx
    </span>
  );
}
