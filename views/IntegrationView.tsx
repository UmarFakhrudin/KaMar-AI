import React from 'react';
import CodeBlock from '../components/CodeBlock';
import { Terminal, FileJson, AlertTriangle, Code2 } from 'lucide-react';

const IntegrationView: React.FC = () => {
  const envExample = `API_KEY=AIzaSyB-KaMarAIStudioKey123456`;
  
  const setupCode = `// 1. Install library
npm install @google/genai

// 2. Setup Service (geminiService.ts)
import { GoogleGenAI } from "@google/genai";

// Inisialisasi client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateText = async (prompt: string) => {
  try {
    // Gunakan model gemini-2.5-flash untuk performa cepat
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error:", error);
    throw error;
  }
};`;

  const usageCode = `// 3. Gunakan di React Component
import { useState } from 'react';
import { generateText } from './geminiService';

export default function ChatApp() {
  const [reply, setReply] = useState('');

  const askGemini = async () => {
    const text = await generateText("Buatkan puisi tentang jeruk");
    setReply(text);
  };

  return (
    <button onClick={askGemini}>Buat Puisi</button>
  );
}`;

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center justify-center p-3 bg-white/20 rounded-2xl mb-4 backdrop-blur-md border border-white/30">
            <Code2 size={32} className="text-white" />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Integrasi React & Gemini</h2>
        <p className="text-orange-100 text-lg">
          Gunakan library <code>@google/genai</code> di dalam project Anda dengan aman.
        </p>
      </div>

      <div className="grid gap-8">
        {/* Step 1: Environment Variables */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-transparent hover:border-orange-300 transition-all">
          <div className="p-6 border-b border-slate-100 bg-orange-50 flex items-start gap-4">
             <div className="bg-orange-500 p-2.5 rounded-xl text-white shrink-0 shadow-md">
               <Terminal size={24} />
             </div>
             <div>
               <h3 className="text-xl font-bold text-slate-900">1. Konfigurasi .env</h3>
               <p className="text-sm text-slate-600 mt-1">
                 Amankan API Key Anda. Jangan tulis langsung di kode (hardcode).
               </p>
             </div>
          </div>
          <div className="p-6">
             <p className="text-sm text-slate-700 mb-2 font-bold uppercase tracking-wide text-orange-600">Buat file .env</p>
             <CodeBlock code={envExample} filename=".env" language="bash" />
             
             <div className="mt-4 bg-slate-800 text-slate-300 p-4 rounded-xl flex gap-3 items-start">
                <AlertTriangle size={20} className="text-yellow-400 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <strong className="text-white block mb-1">PERINGATAN GIT</strong>
                  Pastikan file <code>.env</code> masuk ke dalam <code>.gitignore</code> agar tidak ter-upload ke publik.
                </div>
             </div>
          </div>
        </div>

        {/* Step 2: Implementation */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-transparent hover:border-orange-300 transition-all">
           <div className="p-6 border-b border-slate-100 bg-orange-50 flex items-start gap-4">
             <div className="bg-orange-500 p-2.5 rounded-xl text-white shrink-0 shadow-md">
               <FileJson size={24} />
             </div>
             <div>
               <h3 className="text-xl font-bold text-slate-900">2. Implementasi Kode</h3>
               <p className="text-sm text-slate-600 mt-1">
                 Contoh implementasi service TypeScript.
               </p>
             </div>
          </div>
          <div className="p-6">
            <CodeBlock code={setupCode} filename="services/geminiService.ts" />
            <div className="mt-8">
              <p className="text-sm text-slate-700 mb-2 font-bold uppercase tracking-wide text-orange-600">Contoh Penggunaan UI</p>
              <CodeBlock code={usageCode} filename="components/ChatComponent.tsx" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationView;