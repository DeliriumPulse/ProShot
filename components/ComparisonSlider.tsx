import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GripVertical } from 'lucide-react';

interface ComparisonSliderProps {
  beforeImage: string;
  afterImage: string;
}

const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ beforeImage, afterImage }) => {
  const [isResizing, setIsResizing] = useState(false);
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = () => setIsResizing(true);
  const handleMouseUp = () => setIsResizing(false);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const { left, width } = containerRef.current.getBoundingClientRect();
    const x = clientX - left;
    const newPos = Math.min(Math.max((x / width) * 100, 0), 100);
    setPosition(newPos);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizing) handleMove(e.clientX);
  }, [isResizing, handleMove]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (isResizing) handleMove(e.touches[0].clientX);
  }, [isResizing, handleMove]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isResizing, handleMouseMove, handleTouchMove]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full min-h-[500px] rounded-3xl overflow-hidden select-none cursor-col-resize group border-2 border-zinc-800 bg-black"
      onMouseDown={(e) => {
          setIsResizing(true);
          handleMove(e.clientX);
      }}
      onTouchStart={(e) => {
          setIsResizing(true);
          handleMove(e.touches[0].clientX);
      }}
    >
      {/* After Image (Background) */}
      <img 
        src={afterImage} 
        alt="After" 
        className="absolute inset-0 w-full h-full object-cover" 
        draggable={false}
      />
      
      {/* Label After */}
      <div className="absolute top-6 right-6 bg-[#ccff00] text-black px-4 py-1.5 rounded-full text-xs font-black tracking-widest z-10 shadow-lg">
        RESULT
      </div>

      {/* Before Image (Clipped Overlay) */}
      <div 
        className="absolute inset-0 h-full w-full overflow-hidden"
        style={{ clipPath: `polygon(0 0, ${position}% 0, ${position}% 100%, 0 100%)` }}
      >
        <img 
          src={beforeImage} 
          alt="Before" 
          className="absolute inset-0 w-full h-full object-cover grayscale opacity-75" 
          draggable={false}
        />
        {/* Label Before */}
        <div className="absolute top-6 left-6 bg-black/80 text-white px-4 py-1.5 rounded-full text-xs font-black tracking-widest border border-white/10 backdrop-blur-md">
            ORIGINAL
        </div>
        
        {/* Dark overlay on original to make result pop more */}
        <div className="absolute inset-0 bg-black/20 pointer-events-none"></div>
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white cursor-col-resize z-20 shadow-[0_0_20px_rgba(0,0,0,0.5)]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-xl transform active:scale-110 transition-transform hover:scale-105">
            <GripVertical className="w-6 h-6 text-black" />
        </div>
      </div>
      
      {/* Instructional text that fades out */}
      <div className="absolute bottom-6 left-0 right-0 text-center pointer-events-none opacity-100 group-hover:opacity-0 transition-opacity duration-500 delay-1000">
          <span className="bg-black/50 text-white px-4 py-2 rounded-full text-xs font-medium backdrop-blur-md border border-white/10">
            Drag slider to compare
          </span>
      </div>
    </div>
  );
};

export default ComparisonSlider;