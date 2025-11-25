import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User, Loader2, Sparkles, AlertTriangle, Flame } from 'lucide-react';
import { ChatMessage } from '../types';

const DemoView: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Halo! Selamat datang di KaMar AI Studio. Tanyakan apa saja, saya siap membantu!' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    if (!process.env.API_KEY) {
      setError("API_KEY sistem tidak ditemukan.");
      return;
    }

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userMsg,
        config: {
            systemInstruction: "You are a helpful assistant in 'KaMar AI Studio' web app. Be concise, friendly, and use emojis occasionally."
        }
      });

      const text = response.text || "Maaf, tidak ada respon teks.";
      
      setMessages(prev => [...prev, { role: 'model', text: text }]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Terjadi kesalahan koneksi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 h-[calc(100vh-100px)] flex flex-col">
       {/* Header Chat */}
       <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-t-3xl p-5 text-white shadow-2xl flex justify-between items-center">
         <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
                <Flame size={24} className="text-orange-300" fill="currentColor" />
                Playground
            </h2>
            <p className="text-orange-100/80 text-xs mt-1 font-mono">Model: gemini-2.5-flash</p>
         </div>
         <div className={`px-3 py-1 rounded-full text-xs font-bold border ${process.env.API_KEY ? 'bg-green-500/20 border-green-400 text-green-100' : 'bg-red-500/20 border-red-400 text-red-100'}`}>
            {process.env.API_KEY ? 'SYSTEM READY' : 'NO KEY'}
         </div>
       </div>

       {/* Chat Area */}
       <div className="flex-1 bg-white/90 backdrop-blur-sm border-x border-white/20 overflow-y-auto p-6 space-y-6 relative">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-3xl p-5 shadow-sm flex gap-4 ${
                    msg.role === 'user' 
                    ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-br-none shadow-orange-500/30' 
                    : 'bg-white border border-slate-100 text-slate-800 rounded-bl-none shadow-lg'
                }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                        msg.role === 'user' ? 'bg-white/20 text-white' : 'bg-orange-100 text-orange-600'
                    }`}>
                        {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                    </div>
                    <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                        {msg.text}
                    </div>
                </div>
            </div>
          ))}
          
          {isLoading && (
              <div className="flex justify-start">
                  <div className="bg-white border border-slate-100 p-4 rounded-3xl rounded-bl-none shadow-sm flex items-center gap-3 text-slate-500 text-sm">
                      <Loader2 size={18} className="animate-spin text-orange-500" />
                      <span className="text-orange-500 font-medium">KaMar AI sedang berpikir...</span>
                  </div>
              </div>
          )}
          
          {error && (
              <div className="mx-auto max-w-md bg-red-100 border border-red-200 text-red-800 p-3 rounded-xl flex items-center gap-2 text-sm justify-center my-4 shadow-sm">
                  <AlertTriangle size={16} />
                  {error}
              </div>
          )}
          <div ref={messagesEndRef} />
       </div>

       {/* Input Area */}
       <div className="bg-white p-4 rounded-b-3xl shadow-2xl border-t border-slate-100">
          <div className="relative flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ketik pesan..."
                disabled={isLoading}
                className="w-full bg-slate-100 text-slate-900 placeholder-slate-400 border-2 border-transparent rounded-full py-4 pl-6 pr-14 focus:outline-none focus:bg-white focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all font-medium"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 p-3 bg-orange-600 text-white rounded-full hover:bg-orange-700 hover:scale-105 active:scale-95 disabled:bg-slate-300 disabled:scale-100 disabled:cursor-not-allowed transition-all shadow-lg shadow-orange-500/30"
              >
                 {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
              </button>
          </div>
       </div>
    </div>
  );
};

export default DemoView;