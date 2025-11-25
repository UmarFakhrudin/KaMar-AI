
import React from 'react';
import { BookOpen, Code, Palette, Settings, Flame } from 'lucide-react';
import { TabView } from '../types';

interface HeaderProps {
  currentTab: TabView;
  onTabChange: (tab: TabView) => void;
  isDarkMode: boolean;
}

const Header: React.FC<HeaderProps> = ({ currentTab, onTabChange, isDarkMode }) => {
  const getButtonClass = (tab: TabView) => {
    const isActive = currentTab === tab;
    if (isActive) {
      return 'bg-white text-orange-600 shadow-md scale-105';
    }
    return isDarkMode 
      ? 'text-slate-300 hover:bg-white/10 hover:text-white' 
      : 'text-orange-100 hover:bg-white/20 hover:text-white';
  };

  return (
    <header className={`sticky top-0 z-50 backdrop-blur-lg border-b shadow-lg transition-colors duration-300 ${isDarkMode ? 'bg-black/40 border-white/5' : 'bg-orange-600/30 border-white/20'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2.5 rounded-2xl shadow-xl text-orange-600 transform hover:rotate-12 transition-transform duration-300">
              <Flame size={32} fill="currentColor" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-none tracking-tight drop-shadow-md">KaMar AI Studio</h1>
              <p className={`text-xs md:text-sm font-bold tracking-widest uppercase mt-1 ${isDarkMode ? 'text-slate-400' : 'text-orange-50'}`}>Personal Working Space</p>
            </div>
          </div>

          <nav className="hidden md:flex space-x-2 bg-black/10 p-1.5 rounded-full border border-white/10">
            <button
              onClick={() => onTabChange(TabView.GUIDE)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2 ${getButtonClass(TabView.GUIDE)}`}
            >
              <BookOpen size={18} />
              Panduan
            </button>
            <button
              onClick={() => onTabChange(TabView.INTEGRATION)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2 ${getButtonClass(TabView.INTEGRATION)}`}
            >
              <Code size={18} />
              Integrasi
            </button>
            <button
              onClick={() => onTabChange(TabView.STUDIO)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2 ${getButtonClass(TabView.STUDIO)}`}
            >
              <Palette size={18} />
              Studio Kreatif
            </button>
            <button
              onClick={() => onTabChange(TabView.SETTINGS)}
              className={`px-3 py-2.5 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2 ${getButtonClass(TabView.SETTINGS)}`}
            >
              <Settings size={18} />
            </button>
          </nav>
        </div>
      </div>
      
      {/* Mobile Navigation */}
      <div className={`md:hidden border-t flex justify-around p-2 backdrop-blur-md ${isDarkMode ? 'bg-black/60 border-white/10' : 'bg-orange-800/20 border-white/10'}`}>
         <button onClick={() => onTabChange(TabView.GUIDE)} className={`p-2 rounded-lg ${currentTab === TabView.GUIDE ? 'bg-white/20 text-white' : 'text-white/60'}`}><BookOpen size={24} /></button>
         <button onClick={() => onTabChange(TabView.INTEGRATION)} className={`p-2 rounded-lg ${currentTab === TabView.INTEGRATION ? 'bg-white/20 text-white' : 'text-white/60'}`}><Code size={24} /></button>
         <button onClick={() => onTabChange(TabView.STUDIO)} className={`p-2 rounded-lg ${currentTab === TabView.STUDIO ? 'bg-white/20 text-white' : 'text-white/60'}`}><Palette size={24} /></button>
         <button onClick={() => onTabChange(TabView.SETTINGS)} className={`p-2 rounded-lg ${currentTab === TabView.SETTINGS ? 'bg-white/20 text-white' : 'text-white/60'}`}><Settings size={24} /></button>
      </div>
    </header>
  );
};

export default Header;
