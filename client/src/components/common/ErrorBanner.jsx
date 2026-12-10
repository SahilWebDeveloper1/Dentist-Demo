import React from "react";

export default function ErrorBanner({ message, onRetry }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#B99B72]/40 bg-[#DCEAE5]/65 px-5 py-4 text-sm text-[#1F2624]"
    >
      <p className="font-medium">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-full bg-[#1F2624] px-4 py-1.5 text-xs font-semibold text-[#FCFAF6] hover:bg-[#141918] transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
