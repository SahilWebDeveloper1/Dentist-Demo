import React from "react";

export default function LoadingState({ message = "Loading..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-[#B99B72]/30 bg-[#FCFAF6] px-6 py-10 text-center text-sm font-medium text-[#1F2624]"
    >
      <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-[#B99B72]/30 border-t-[#1F2624]" />
      <p>{message}</p>
    </div>
  );
}
