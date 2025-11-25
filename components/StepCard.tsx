import React from 'react';
import { ExternalLink } from 'lucide-react';

interface StepCardProps {
  number: number;
  title: string;
  children: React.ReactNode;
  isActive?: boolean;
  link?: string;
}

const StepCard: React.FC<StepCardProps> = ({ number, title, children, isActive = false, link }) => {
  return (
    <div className={`relative pl-8 sm:pl-12 py-6 group ${isActive ? 'opacity-100' : 'opacity-90 hover:opacity-100 transition-opacity'}`}>
      {/* Connector Line */}
      <div className="absolute left-3 sm:left-5 top-6 bottom-0 w-0.5 bg-white/30 group-last:hidden" />
      
      {/* Number Bubble */}
      <div className={`absolute left-0 sm:left-2 top-6 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm sm:text-base font-black shadow-lg z-10 
        bg-white text-orange-600 ring-4 ring-orange-400/30`}>
        {number}
      </div>

      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-5 sm:p-6 shadow-xl border-2 border-transparent hover:border-orange-200 transition-all duration-300 transform hover:-translate-y-1">
        <h3 className="text-xl font-bold text-orange-900 mb-3 flex items-center gap-2">
          {title}
          {link && (
             <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold ml-auto hover:bg-orange-600 hover:text-white transition-colors">
               Buka Link <ExternalLink size={12} className="ml-1" />
             </a>
          )}
        </h3>
        <div className="text-slate-700 leading-relaxed text-sm sm:text-base font-medium">
          {children}
        </div>
      </div>
    </div>
  );
};

export default StepCard;