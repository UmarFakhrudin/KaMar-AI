
import React from 'react';
import { Moon, Sun, Key, Save, ShieldAlert, Settings } from 'lucide-react';

interface SettingsViewProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ apiKey, setApiKey, isDarkMode, toggleTheme }) => {
  const [localKey, setLocalKey] = React.useState(apiKey);
  const [saved, setSaved] = React.useState(false);

  const handleSave = () => {
    setApiKey(localKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className={`rounded-3xl p-8 shadow-2xl border ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white/95 border-orange-200'}`}>
        <h2 className={`text-3xl font-bold mb-8 flex items-center gap-3 ${isDarkMode ? 'text-white' : 'text-orange-600'}`}>
          <Settings size={32} />
          Pengaturan Studio
        </h2>

        {/* Theme Toggle */}
        <div className={`mb-8 p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-orange-50 border-orange-100'}`}>
          <div className="flex justify-between items-center">
            <div>
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Tampilan Aplikasi</h3>
              <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Sesuaikan suasana KaMar AI Studio.
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className={`p-4 rounded-full transition-all transform hover:scale-110 active:scale-95 shadow-lg flex items-center gap-2 font-bold ${
                isDarkMode 
                  ? 'bg-slate-700 text-yellow-400 ring-2 ring-yellow-400/20' 
                  : 'bg-orange-500 text-white ring-2 ring-orange-300'
              }`}
            >
              {isDarkMode ? <Moon size={24} fill="currentColor" /> : <Sun size={24} fill="currentColor" />}
              {isDarkMode ? 'Mode Gelap' : 'Mode Terang'}
            </button>
          </div>
        </div>

        {/* API Key Setting */}
        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex items-start gap-4 mb-4">
            <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-slate-700 text-orange-400' : 'bg-orange-100 text-orange-600'}`}>
               <Key size={24} />
            </div>
            <div>
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Konfigurasi API Key</h3>
              <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Masukkan kunci Google Gemini API Anda untuk akses fitur penuh.
              </p>
            </div>
          </div>

          <div className="space-y-4">
             <input
                type="password"
                value={localKey}
                onChange={(e) => setLocalKey(e.target.value)}
                placeholder="AIza..."
                className={`w-full p-4 rounded-xl border-2 font-mono text-sm focus:outline-none focus:ring-4 transition-all ${
                  isDarkMode 
                    ? 'bg-slate-900 border-slate-600 text-white focus:border-orange-500 focus:ring-orange-500/20' 
                    : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-orange-500 focus:ring-orange-500/20'
                }`}
             />
             
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-xs text-orange-500 bg-orange-500/10 px-3 py-1.5 rounded-lg">
                   <ShieldAlert size={14} />
                   Key disimpan lokal di browser Anda.
                </div>
                <button
                  onClick={handleSave}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-600/20 transition-all active:scale-95"
                >
                  <Save size={18} />
                  {saved ? 'Tersimpan!' : 'Simpan Key'}
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
