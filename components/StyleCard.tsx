import React from 'react';
import { HeadshotStyle } from '../types';
import { Briefcase, Monitor, Sun, Camera, Star } from 'lucide-react';

interface StyleCardProps {
  style: HeadshotStyle;
  isSelected: boolean;
  onSelect: (style: HeadshotStyle) => void;
}

const StyleCard: React.FC<StyleCardProps> = ({ style, isSelected, onSelect }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'briefcase': return <Briefcase className="w-5 h-5" />;
      case 'monitor': return <Monitor className="w-5 h-5" />;
      case 'sun': return <Sun className="w-5 h-5" />;
      case 'camera': return <Camera className="w-5 h-5" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  return (
    <button
      onClick={() => onSelect(style)}
      className={`
        relative group flex flex-col items-start p-6 rounded-2xl border text-left transition-all duration-300
        ${isSelected 
          ? 'border-[#ccff00] bg-[#ccff00]/5 shadow-[0_0_30px_rgba(204,255,0,0.15)]' 
          : 'border-white/10 bg-zinc-900/50 hover:bg-zinc-800 hover:border-white/20'
        }
      `}
    >
      <div className={`
        p-3 rounded-xl mb-4 transition-colors
        ${isSelected ? 'bg-[#ccff00] text-black' : 'bg-zinc-800 text-zinc-400 group-hover:text-white group-hover:bg-zinc-700'}
      `}>
        {getIcon(style.icon)}
      </div>
      <h3 className={`text-lg font-bold mb-2 ${isSelected ? 'text-[#ccff00]' : 'text-white'}`}>
        {style.name}
      </h3>
      <p className="text-sm text-zinc-400 leading-relaxed font-medium">
        {style.description}
      </p>
      
      {isSelected && (
        <div className="absolute top-4 right-4 w-2 h-2 bg-[#ccff00] rounded-full shadow-[0_0_10px_#ccff00]" />
      )}
    </button>
  );
};

export default StyleCard;