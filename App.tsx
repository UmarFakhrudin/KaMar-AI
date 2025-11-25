
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import GuideView from './views/GuideView';
import IntegrationView from './views/IntegrationView';
import StudioView from './views/StudioView';
import SettingsView from './views/SettingsView';
import { TabView } from './types';
import { MessageCircle } from 'lucide-react';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<TabView>(TabView.STUDIO);
  const [apiKey, setApiKey] = useState<string>(process.env.API_KEY || '');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Load from local storage
  useEffect(() => {
    const savedKey = localStorage.getItem('kamar_ai_key');
    if (savedKey) setApiKey(savedKey);
    
    const savedTheme = localStorage.getItem('kamar_ai_theme');
    if (savedTheme === 'dark') setIsDarkMode(true);
  }, []);

  const handleSetApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('kamar_ai_key', key);
  };

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('kamar_ai_theme', newMode ? 'dark' : 'light');
  };

  const renderContent = () => {
    switch (currentTab) {
      case TabView.GUIDE:
        return <GuideView />;
      case TabView.INTEGRATION:
        return <IntegrationView />;
      case TabView.STUDIO:
        return <StudioView apiKey={apiKey} isDarkMode={isDarkMode} />;
      case TabView.SETTINGS:
        return <SettingsView apiKey={apiKey} setApiKey={handleSetApiKey} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />;
      default:
        return <StudioView apiKey={apiKey} isDarkMode={isDarkMode} />;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-500 ${
      isDarkMode 
        ? 'bg-slate-950 text-slate-100' 
        : 'bg-gradient-to-br from-orange-500 via-red-500 to-orange-700 text-white'
    }`}>
      <Header currentTab={currentTab} onTabChange={setCurrentTab} isDarkMode={isDarkMode} />
      
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto w-full">
          {renderContent()}
        </div>
      </main>

      <footer className={`py-8 mt-12 border-t backdrop-blur-sm ${isDarkMode ? 'bg-black/40 border-slate-800' : 'bg-black/10 border-white/10'}`}>
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold tracking-tight mb-2">KaMar AI Personal Working</h2>
          <p className="text-sm font-medium opacity-80 uppercase tracking-widest text-orange-200">Dunia Baru Akan Dimulai</p>
          
          <div className="mt-6 flex flex-col items-center justify-center gap-2">
            <p className="text-sm font-medium flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/20">
              <MessageCircle size={16} className="text-green-400" />
              Butuh bantuan? Hubungi WhatsApp: 
              <a href="https://wa.me/6289676668137" target="_blank" rel="noopener noreferrer" className="font-bold text-white hover:text-green-300 transition-colors">
                0896-7666-8137
              </a>
            </p>
          </div>

          <p className="mt-6 text-xs opacity-50">
             © {new Date().getFullYear()} Powered by Google Gemini
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;