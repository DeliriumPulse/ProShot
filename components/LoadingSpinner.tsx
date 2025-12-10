import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner: React.FC<{ message?: string }> = ({ message = "Generating..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center space-y-6">
      <div className="relative">
        <div className="absolute inset-0 bg-[#ccff00]/20 blur-xl rounded-full animate-pulse"></div>
        <Loader2 className="w-14 h-14 text-[#ccff00] animate-spin relative z-10" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-white mb-2">Creating Magic</h3>
        <p className="text-zinc-400 text-sm font-medium animate-pulse">{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;