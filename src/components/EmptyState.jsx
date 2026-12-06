import React from 'react';
import { Link } from 'react-router-dom';

export function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-10 text-center max-w-lg mx-auto shadow-sm">
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-[#F0F8F3] text-[#087C50] flex items-center justify-center mx-auto mb-5">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="text-xl font-bold text-[#183D30] mb-2">{title}</h3>
      <p className="text-sm text-[#4B6B5F] leading-relaxed mb-6">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#087C50] text-white text-sm font-semibold hover:bg-[#066340] transition-colors shadow-sm"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          onClick={onAction}
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#087C50] text-white text-sm font-semibold hover:bg-[#066340] transition-colors shadow-sm cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
