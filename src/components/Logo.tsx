import React from 'react';

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-0 ${className}`}>
      <div className="bg-[#004D35] px-3 py-1 text-white font-bold text-xl tracking-tighter">
        CEF.-
      </div>
      <div className="text-[#004D35] px-2 font-bold text-xl tracking-tighter">
        udima
      </div>
    </div>
  );
}
