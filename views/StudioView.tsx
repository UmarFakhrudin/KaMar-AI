
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality, Type, FunctionDeclaration } from "@google/genai";
import { 
  Send, Image as ImageIcon, Video, Mic, Wand2, Search, 
  Loader2, Download, Upload, Play, MessageSquare, X, AlertTriangle, User, Bot, 
  Trash2, Phone, MoreVertical, Paperclip, Smile, ImagePlus
} from 'lucide-react';
import { StudioMode, ChatMessage } from '../types';

interface StudioViewProps {
  apiKey: string;
  isDarkMode: boolean;
}

// --- AUDIO UTILS ---
// Decode Base64 to Uint8Array
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Create WAV Header for Raw PCM Data
function createWavHeader(dataLength: number, sampleRate: number = 24000, numChannels: number = 1) {
  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);

  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true); // 16-bit
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  return buffer;
}

// Decode and Play Audio
async function playAudioData(base64Data: string, ctx: AudioContext) {
  const pcmData = decode(base64Data);
  const dataInt16 = new Int16Array(pcmData.buffer);
  const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < dataInt16.length; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start(0);
}

const StudioView: React.FC<StudioViewProps> = ({ apiKey, isDarkMode }) => {
  const [mode, setMode] = useState<StudioMode>(StudioMode.IMAGE);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Result state can handle: string (url/text), object (canvas), or specifically for Audio: { type: 'AUDIO', data: base64 }
  const [result, setResult] = useState<any>(null); 
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // Audio Config
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>('female');
  const [language, setLanguage] = useState<'id' | 'en'>('id');

  // Chat Config
  const [chatPersona, setChatPersona] = useState<'tania' | 'indra'>('tania');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const getClient = () => new GoogleGenAI({ apiKey });

  // Scroll to bottom chat
  useEffect(() => {
    if (mode === StudioMode.CHAT) {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, mode, isLoading]);

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearChat = () => {
    setChatHistory([]);
    setPrompt('');
  };

  // Helper to Download Media
  const downloadMedia = (dataUrl: string, filename: string) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Helper to Download Audio (Wrap PCM to WAV)
  const downloadAudio = (base64Data: string) => {
    try {
        const pcmData = decode(base64Data);
        const wavHeader = createWavHeader(pcmData.length);
        const blob = new Blob([wavHeader, pcmData], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        downloadMedia(url, `kamar-ai-audio-${Date.now()}.wav`);
    } catch (e) {
        console.error("Gagal convert audio", e);
        setError("Gagal menyiapkan download audio.");
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !selectedFile) return;
    if (!apiKey) {
      setError("Harap masukkan API Key di menu Pengaturan.");
      return;
    }

    setIsLoading(true);
    setError(null);
    
    // Reset result jika bukan mode chat
    if (mode !== StudioMode.CHAT) setResult(null);

    const ai = getClient();

    try {
      // ==========================================
      // MODE: IMAGE GENERATION
      // ==========================================
      if (mode === StudioMode.IMAGE) {
        const parts: any[] = [];
        if (selectedFile) {
            const base64Image = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(selectedFile);
            });
            parts.push({ 
                inlineData: { 
                    data: base64Image.split(',')[1], 
                    mimeType: selectedFile.type 
                } 
            });
        }
        parts.push({ text: prompt });

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts }
        });

        const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (part && part.inlineData) {
            setResult(`data:image/png;base64,${part.inlineData.data}`);
        } else {
             const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text);
             if (textPart && textPart.text) throw new Error(`Model: ${textPart.text.substring(0, 100)}...`);
             throw new Error("Tidak ada gambar yang dihasilkan.");
        }

      // ==========================================
      // MODE: CHAT (Tania & Indra)
      // ==========================================
      } else if (mode === StudioMode.CHAT) {
         const currentPrompt = prompt;
         setPrompt(''); 
         
         const newHistory = [...chatHistory, { role: 'user', text: currentPrompt } as ChatMessage];
         setChatHistory(newHistory);

         // Define Tool for "Sending Photo" (PAP)
         const sendPhotoTool: FunctionDeclaration = {
             name: "send_photo",
             description: "Call this function when the user asks for a photo, picture, selfie, or PAP (Post a Picture) of you or the current context.",
             parameters: {
                 type: Type.OBJECT,
                 properties: {
                     description: {
                         type: Type.STRING,
                         description: "A detailed visual description of the photo to be generated. Include your appearance (Tania: Indonesian woman, friendly; Indra: Indonesian man, cool) and the activity/scene."
                     }
                 },
                 required: ["description"]
             }
         };

         // System Instruction
         let systemInstruction = "";
         if (chatPersona === 'tania') {
             systemInstruction = "Nama kamu adalah Tania. Kamu adalah asisten AI wanita Indonesia yang cerdas, ramah, periang, dan penuh perhatian. Kamu bisa mengirim foto/pap jika diminta menggunakan tool send_photo. Gunakan bahasa gaul yang sopan dan emoji.";
         } else {
             systemInstruction = "Nama kamu adalah Indra. Kamu adalah asisten AI pria Indonesia yang tenang, keren, dan dewasa. Kamu bisa mengirim foto/pap jika diminta menggunakan tool send_photo.";
         }

         const response = await ai.models.generateContent({
             model: 'gemini-2.5-flash',
             contents: currentPrompt, // Sending just last prompt for stateless simulation or construct history
             config: { 
                 systemInstruction,
                 tools: [{ functionDeclarations: [sendPhotoTool] }]
             }
         });

         // Check for Function Call (PAP)
         const functionCall = response.candidates?.[0]?.content?.parts?.find(p => p.functionCall);
         
         if (functionCall?.functionCall) {
             const fc = functionCall.functionCall;
             if (fc.name === 'send_photo') {
                 // Add "Thinking/Sending" message
                 const tempId = Date.now();
                 setChatHistory(prev => [...prev, { role: 'model', text: "📸 Sedang mengambil foto..." }]);
                 
                 const args = fc.args as any;
                 const imagePrompt = args.description || `Selfie of ${chatPersona === 'tania' ? 'Indonesian woman named Tania' : 'Indonesian man named Indra'}`;
                 
                 // Generate the Image using Flash Image model
                 const imgResponse = await ai.models.generateContent({
                     model: 'gemini-2.5-flash-image',
                     contents: imagePrompt + ", photorealistic, high quality, 8k, selfie style"
                 });

                 const imgPart = imgResponse.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
                 
                 if (imgPart && imgPart.inlineData) {
                    const base64Img = `data:image/png;base64,${imgPart.inlineData.data}`;
                    // Update history replacing the "Taking photo" message or adding new one
                    setChatHistory(prev => {
                        const filtered = prev.filter(m => m.text !== "📸 Sedang mengambil foto...");
                        return [...filtered, { 
                            role: 'model', 
                            text: `Ini fotonya ya! (${imagePrompt})`, 
                            image: base64Img 
                        }];
                    });
                 } else {
                    setChatHistory(prev => [...prev, { role: 'model', text: "Yah, kameranya lagi error nih kak :( Gagal kirim gambar." }]);
                 }
             }
         } else {
             // Normal Text Response
             const reply = response.text || "Maaf, saya tidak mengerti.";
             setChatHistory(prev => [...prev, { role: 'model', text: reply }]);
         }

      // ==========================================
      // MODE: VIDEO
      // ==========================================
      } else if (mode === StudioMode.VIDEO) {
        let operation = await ai.models.generateVideos({
          model: 'veo-3.1-fast-generate-preview',
          prompt: prompt,
          config: { numberOfVideos: 1, aspectRatio: '16:9', resolution: '720p' }
        });
        
        while (!operation.done) {
          await new Promise(r => setTimeout(r, 5000));
          operation = await ai.operations.getVideosOperation({operation: operation});
        }
        
        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (videoUri) {
          const vidRes = await fetch(`${videoUri}&key=${apiKey}`);
          if (!vidRes.ok) throw new Error("Gagal unduh video.");
          const blob = await vidRes.blob();
          setResult(URL.createObjectURL(blob));
        } else {
            throw new Error("Gagal membuat video.");
        }

      // ==========================================
      // MODE: AUDIO
      // ==========================================
      } else if (mode === StudioMode.AUDIO) {
        const voiceName = voiceGender === 'female' ? 'Kore' : 'Fenrir';
        const finalPrompt = language === 'id' ? `(Bahasa Indonesia) ${prompt}` : `(English) ${prompt}`;

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash-preview-tts",
          contents: [{ parts: [{ text: finalPrompt }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName } },
            },
          },
        });

        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioData) {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
            await playAudioData(audioData, ctx);
            // Store result specific for Audio
            setResult({ type: 'AUDIO', data: audioData });
        } else {
           throw new Error("Gagal menghasilkan audio.");
        }

      // ==========================================
      // MODE: EDIT
      // ==========================================
      } else if (mode === StudioMode.EDIT) {
        if (!selectedFile) throw new Error("Pilih foto dulu.");
        const base64Image = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(selectedFile);
        });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    { inlineData: { data: base64Image.split(',')[1], mimeType: selectedFile.type } },
                    { text: prompt.trim() || "Improve quality" }
                ]
            }
        });
        const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (part) setResult(`data:image/png;base64,${part.inlineData.data}`);
        else throw new Error("Gagal edit gambar.");

      // ==========================================
      // MODE: CANVAS
      // ==========================================
      } else if (mode === StudioMode.CANVAS) {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { tools: [{googleSearch: {}}] }
        });
        setResult({ text: response.text, chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] });
      }

    } catch (err: any) {
      console.error(err);
      let userMsg = err.message || "Error tidak diketahui.";
      if (userMsg.includes("429") || userMsg.includes("RESOURCE_EXHAUSTED")) userMsg = "Kuota Limit Tercapai (429). Tunggu sebentar.";
      if (userMsg.includes("SAFETY")) userMsg = "Konten diblokir filter keamanan.";
      setError(userMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const renderTools = () => (
    <div className={`flex flex-wrap gap-2 mb-6 p-2 rounded-2xl border ${isDarkMode ? 'bg-black/30 border-white/10' : 'bg-white/40 border-white/20'}`}>
      {[
        { id: StudioMode.IMAGE, icon: ImageIcon, label: 'Gambar' },
        { id: StudioMode.CHAT, icon: MessageSquare, label: 'Chat AI' },
        { id: StudioMode.VIDEO, icon: Video, label: 'Video' },
        { id: StudioMode.AUDIO, icon: Mic, label: 'Suara' },
        { id: StudioMode.EDIT, icon: Wand2, label: 'Edit Foto' },
        { id: StudioMode.CANVAS, icon: Search, label: 'Canvas' },
      ].map((tool) => (
        <button
          key={tool.id}
          onClick={() => { 
            setMode(tool.id as StudioMode); 
            setResult(null); 
            setError(null); 
            setPrompt(''); 
            setSelectedFile(null);
          }}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all text-sm ${
            mode === tool.id 
              ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg scale-105' 
              : isDarkMode ? 'text-slate-400 hover:bg-white/10' : 'text-slate-700 hover:bg-white/50'
          }`}
        >
          <tool.icon size={16} />
          {tool.label}
        </button>
      ))}
    </div>
  );

  const isChatMode = mode === StudioMode.CHAT;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 min-h-[80vh]">
      {renderTools()}

      <div className="grid md:grid-cols-12 gap-6">
        {/* ================= LEFT COLUMN ================= */}
        <div className={`md:col-span-4 lg:col-span-4 flex flex-col gap-4 ${isChatMode ? 'h-fit' : ''}`}>
           
           <div className={`p-6 rounded-3xl border shadow-xl flex flex-col h-full ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white/90 border-white backdrop-blur'}`}>
              
              {isChatMode ? (
                <>
                  <h3 className={`text-xl font-bold mb-6 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    <User size={20} className="text-orange-500" />
                    Pilih Teman Ngobrol
                  </h3>
                  
                  <div className="flex flex-col gap-3 mb-6">
                     <button 
                        onClick={() => setChatPersona('tania')}
                        className={`p-4 rounded-xl flex items-center gap-4 transition-all border-2 text-left ${
                          chatPersona === 'tania' 
                          ? 'border-pink-500 bg-pink-500/10' 
                          : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                     >
                        <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center text-pink-500 shadow-sm">
                           <User size={24} />
                        </div>
                        <div>
                           <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Tania</div>
                           <div className="text-xs text-slate-500">Wanita, Ramah & Ceria</div>
                        </div>
                        {chatPersona === 'tania' && <div className="w-3 h-3 bg-pink-500 rounded-full ml-auto animate-pulse" />}
                     </button>

                     <button 
                        onClick={() => setChatPersona('indra')}
                        className={`p-4 rounded-xl flex items-center gap-4 transition-all border-2 text-left ${
                          chatPersona === 'indra' 
                          ? 'border-blue-500 bg-blue-500/10' 
                          : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                     >
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 shadow-sm">
                           <User size={24} />
                        </div>
                        <div>
                           <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Indra</div>
                           <div className="text-xs text-slate-500">Pria, Sopan & Formal</div>
                        </div>
                        {chatPersona === 'indra' && <div className="w-3 h-3 bg-blue-500 rounded-full ml-auto animate-pulse" />}
                     </button>
                  </div>
                  
                  <div className="bg-orange-50 dark:bg-slate-800 p-4 rounded-xl text-xs text-slate-600 dark:text-slate-400 mb-4 border border-orange-100 dark:border-slate-700">
                     <p className="font-bold mb-1 flex items-center gap-1"><ImagePlus size={14}/> Fitur PAP:</p>
                     Coba minta: "Kirim foto lagi di pantai dong" atau "PAP selfie".
                  </div>

                  <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-700">
                     <button 
                        onClick={handleClearChat}
                        className="w-full py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-500 font-bold hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all flex items-center justify-center gap-2"
                     >
                        <Trash2 size={18} />
                        Hapus Percakapan
                     </button>
                  </div>
                </>
              ) : (
                /* STANDARD INPUT PANEL */
                <>
                  <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {mode === StudioMode.IMAGE && 'Studio Gambar'}
                    {mode === StudioMode.VIDEO && 'Buat Video'}
                    {mode === StudioMode.AUDIO && 'Teks ke Suara'}
                    {mode === StudioMode.EDIT && 'Edit Foto'}
                    {mode === StudioMode.CANVAS && 'Smart Canvas'}
                  </h3>

                  {(mode === StudioMode.EDIT || mode === StudioMode.IMAGE) && (
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`relative border-2 border-dashed rounded-2xl p-6 mb-4 flex flex-col items-center justify-center cursor-pointer transition-colors group ${
                        isDarkMode 
                            ? 'border-slate-600 hover:border-orange-500 bg-slate-800' 
                            : 'border-orange-200 hover:border-orange-500 bg-orange-50'
                        }`}
                    >
                        {selectedFile ? (
                            <div className="text-center w-full relative">
                                <button onClick={handleRemoveFile} className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600 z-10"><X size={14} /></button>
                                <p className="font-bold text-orange-600 mb-2 truncate max-w-[200px] mx-auto">{selectedFile.name}</p>
                                <img src={URL.createObjectURL(selectedFile)} alt="preview" className="h-32 object-contain mx-auto rounded-lg shadow-sm" />
                            </div>
                        ) : (
                            <>
                                <Upload size={32} className={`mb-2 group-hover:scale-110 transition-transform ${isDarkMode ? 'text-slate-500' : 'text-orange-400'}`} />
                                <p className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                    {mode === StudioMode.IMAGE ? 'Upload gambar (Opsional)' : 'Klik untuk upload foto'}
                                </p>
                            </>
                        )}
                        <input type="file" ref={fileInputRef} onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="hidden" accept="image/*" />
                    </div>
                  )}

                  {mode === StudioMode.AUDIO && (
                    <div className="flex gap-4 mb-4">
                      <div className="flex-1">
                          <label className={`text-xs font-bold mb-1 block ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Suara</label>
                          <div className="flex bg-slate-100 rounded-lg p-1">
                              <button onClick={() => setVoiceGender('male')} className={`flex-1 py-1 rounded text-xs font-bold ${voiceGender === 'male' ? 'bg-white text-orange-600 shadow' : 'text-slate-500'}`}>Pria</button>
                              <button onClick={() => setVoiceGender('female')} className={`flex-1 py-1 rounded text-xs font-bold ${voiceGender === 'female' ? 'bg-white text-orange-600 shadow' : 'text-slate-500'}`}>Wanita</button>
                          </div>
                      </div>
                      <div className="flex-1">
                          <label className={`text-xs font-bold mb-1 block ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Bahasa</label>
                          <div className="flex bg-slate-100 rounded-lg p-1">
                              <button onClick={() => setLanguage('id')} className={`flex-1 py-1 rounded text-xs font-bold ${language === 'id' ? 'bg-white text-orange-600 shadow' : 'text-slate-500'}`}>ID</button>
                              <button onClick={() => setLanguage('en')} className={`flex-1 py-1 rounded text-xs font-bold ${language === 'en' ? 'bg-white text-orange-600 shadow' : 'text-slate-500'}`}>EN</button>
                          </div>
                      </div>
                    </div>
                  )}

                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={
                        mode === StudioMode.EDIT ? "Contoh: Perbaiki foto ini, hilangkan goresan." :
                        mode === StudioMode.IMAGE && selectedFile ? "Jelaskan perubahan yang diinginkan..." :
                        mode === StudioMode.AUDIO ? "Masukkan teks..." :
                        "Ketik prompt detail di sini..."
                    }
                    className={`w-full p-4 rounded-xl resize-none mb-4 focus:ring-4 focus:outline-none transition-all flex-grow h-40 ${
                        isDarkMode 
                        ? 'bg-slate-800 text-white placeholder-slate-500 border-slate-700 focus:border-orange-500 focus:ring-orange-500/20' 
                        : 'bg-slate-50 text-slate-900 placeholder-slate-400 border-slate-200 focus:border-orange-500 focus:ring-orange-500/20'
                    }`}
                  />

                  <button
                    onClick={handleGenerate}
                    disabled={isLoading || (!prompt.trim() && !selectedFile)}
                    className="w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 shadow-orange-500/30"
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                    {isLoading ? 'Sedang Memproses...' : 'Mulai Generasi'}
                  </button>
                  
                  {error && (
                    <div className="mt-6 p-4 bg-red-50/90 border-l-4 border-red-500 text-red-800 text-sm rounded-r-lg flex flex-col gap-1 animate-in fade-in slide-in-from-bottom-2 shadow-sm">
                        <div className="flex items-center gap-2 font-bold text-red-700">
                            <AlertTriangle size={18} /> Gagal
                        </div>
                        <p className="break-words leading-relaxed">{error}</p>
                    </div>
                  )}
                </>
              )}
           </div>
        </div>

        {/* ================= RIGHT COLUMN ================= */}
        <div className="md:col-span-8 lg:col-span-8 h-full min-h-[500px]">
           <div className={`rounded-3xl border shadow-xl overflow-hidden flex flex-col h-full ${isDarkMode ? 'bg-black/40 border-slate-700' : 'bg-white/60 border-white backdrop-blur'}`}>
               
               {isChatMode ? (
                 /* ==== CHAT INTERFACE ==== */
                 <div className="flex flex-col h-[600px] md:h-[700px]">
                    <div className={`px-6 py-4 border-b flex justify-between items-center ${isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-100'}`}>
                       <div className="flex items-center gap-3">
                          <div className={`relative w-10 h-10 rounded-full flex items-center justify-center ${chatPersona === 'tania' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'}`}>
                             <Bot size={20} />
                             <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                          </div>
                          <div>
                             <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{chatPersona === 'tania' ? 'Tania' : 'Indra'}</h4>
                             <p className="text-xs text-green-500 font-bold flex items-center gap-1">
                               Online <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                             </p>
                          </div>
                       </div>
                       <div className="flex gap-2 text-slate-400">
                          <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><Phone size={20} /></button>
                          <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><Video size={20} /></button>
                          <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><MoreVertical size={20} /></button>
                       </div>
                    </div>

                    <div className={`flex-1 overflow-y-auto p-4 md:p-6 space-y-4 ${isDarkMode ? 'bg-slate-950/50' : 'bg-slate-50/50'}`}>
                       {chatHistory.length === 0 && (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                             <MessageSquare size={48} className="mb-2" />
                             <p>Mulai percakapan dengan {chatPersona === 'tania' ? 'Tania' : 'Indra'}</p>
                          </div>
                       )}

                       {chatHistory.map((msg, idx) => {
                          const isUser = msg.role === 'user';
                          return (
                            <div key={idx} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
                               <div className={`max-w-[80%] md:max-w-[70%] flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                                   <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm mt-auto ${
                                      isUser 
                                      ? 'bg-orange-500 text-white' 
                                      : chatPersona === 'tania' ? 'bg-pink-500 text-white' : 'bg-blue-500 text-white'
                                   }`}>
                                      {isUser ? <User size={14} /> : <Bot size={14} />}
                                   </div>

                                   <div className={`relative px-4 py-3 shadow-sm text-sm leading-relaxed ${
                                      isUser 
                                        ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl rounded-br-sm' 
                                        : isDarkMode 
                                            ? 'bg-slate-800 text-slate-100 rounded-2xl rounded-bl-sm border border-slate-700' 
                                            : 'bg-white text-slate-800 rounded-2xl rounded-bl-sm border border-slate-100'
                                   }`}>
                                      {msg.image && (
                                        <div className="mb-2 relative group rounded-lg overflow-hidden">
                                            <img src={msg.image} alt="Generated" className="w-full h-auto max-h-[300px] object-cover" />
                                            <button 
                                              onClick={() => downloadMedia(msg.image!, `kamar-ai-chat-${Date.now()}.png`)}
                                              className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-1.5 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                              title="Download Gambar"
                                            >
                                                <Download size={16} />
                                            </button>
                                        </div>
                                      )}
                                      {msg.text}
                                      <div className={`text-[10px] mt-1 text-right opacity-70 ${isUser ? 'text-orange-100' : 'text-slate-400'}`}>
                                         {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                      </div>
                                   </div>
                               </div>
                            </div>
                          );
                       })}
                       
                       {isLoading && (
                          <div className="flex w-full justify-start">
                             <div className="flex items-end gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${chatPersona === 'tania' ? 'bg-pink-500 text-white' : 'bg-blue-500 text-white'}`}>
                                   <Bot size={14} />
                                </div>
                                <div className={`px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1 items-center ${isDarkMode ? 'bg-slate-800' : 'bg-white'}`}>
                                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                                </div>
                             </div>
                          </div>
                       )}
                       <div ref={chatEndRef} />
                    </div>

                    <div className={`p-4 border-t ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                       <div className="flex items-center gap-2">
                          <button className={`p-3 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors`}>
                             <Paperclip size={20} />
                          </button>
                          <input
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleGenerate();
                                }
                            }}
                            placeholder="Ketik pesan (ex: Kirim foto kamu dong)..."
                            className={`flex-1 p-3 rounded-full border focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all ${
                                isDarkMode 
                                ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500' 
                                : 'bg-slate-100 border-slate-200 text-slate-900'
                            }`}
                          />
                          <button
                            onClick={handleGenerate}
                            disabled={!prompt.trim() || isLoading}
                            className={`p-3 rounded-full text-white shadow-lg transition-transform active:scale-95 disabled:opacity-50 disabled:scale-100 ${
                                chatPersona === 'tania' ? 'bg-pink-500 hover:bg-pink-600' : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                          >
                             {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                          </button>
                       </div>
                    </div>
                 </div>
               ) : (
                 /* ==== STANDARD RESULT PREVIEW ==== */
                 <div className="flex flex-col h-full">
                    <div className={`p-4 border-b ${isDarkMode ? 'border-slate-700' : 'border-white/20'} flex justify-between items-center`}>
                        <h3 className={`font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                            Hasil Output
                        </h3>
                        {/* Download Buttons for Standard Modes */}
                        {result && typeof result === 'string' && (result.startsWith('data:image') || result.startsWith('blob:')) && (
                            <button 
                                onClick={() => downloadMedia(result, `kamar-ai-result-${Date.now()}.png`)}
                                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-full text-sm font-bold shadow-md transition-all active:scale-95"
                            >
                                <Download size={16} /> Download
                            </button>
                        )}
                        {/* Audio Result is Object */}
                        {result && result.type === 'AUDIO' && (
                             <button 
                                onClick={() => downloadAudio(result.data)}
                                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-full text-sm font-bold shadow-md transition-all active:scale-95"
                            >
                                <Download size={16} /> Download Audio
                            </button>
                        )}
                    </div>
                    
                    <div className="flex-1 p-6 flex items-center justify-center overflow-y-auto bg-slate-50/50 dark:bg-black/20">
                        {isLoading ? (
                            <div className="text-center">
                                <div className="relative w-20 h-20 mx-auto mb-4">
                                    <div className="absolute inset-0 border-4 border-orange-200 rounded-full animate-ping"></div>
                                    <div className="absolute inset-0 border-4 border-orange-500 rounded-full border-t-transparent animate-spin"></div>
                                </div>
                                <p className="text-orange-500 font-medium animate-pulse">KaMar AI sedang bekerja...</p>
                                {mode === StudioMode.VIDEO && <p className="text-xs text-slate-500 mt-2">Video membutuhkan waktu ~1 menit</p>}
                            </div>
                        ) : result ? (
                            <div className="w-full h-full flex flex-col items-center justify-center">
                                {mode === StudioMode.IMAGE && <img src={result} alt="Generated" className="max-w-full max-h-[500px] rounded-xl shadow-lg object-contain" />}
                                {mode === StudioMode.EDIT && <img src={result} alt="Edited" className="max-w-full max-h-[500px] rounded-xl shadow-lg object-contain" />}
                                {mode === StudioMode.VIDEO && (
                                    <video controls autoPlay loop className="max-w-full rounded-xl shadow-lg">
                                        <source src={result} type="video/mp4" />
                                    </video>
                                )}
                                {mode === StudioMode.AUDIO && (
                                    <div className="text-center p-8 bg-orange-50 rounded-2xl w-full border border-orange-100 max-w-sm">
                                        <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center text-white mx-auto mb-4 shadow-lg animate-pulse">
                                            <Play size={32} fill="currentColor" />
                                        </div>
                                        <p className="text-slate-800 font-bold mb-2">Audio Berhasil Dibuat!</p>
                                        <p className="text-xs text-slate-500">Klik tombol download di pojok kanan atas untuk menyimpan.</p>
                                    </div>
                                )}
                                {mode === StudioMode.CANVAS && (
                                    <div className="text-left w-full h-full overflow-y-auto max-h-[500px] pr-2 custom-scrollbar p-2">
                                        <p className={`whitespace-pre-wrap leading-relaxed ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{result.text}</p>
                                        {result.chunks && result.chunks.length > 0 && (
                                            <div className="mt-4 pt-4 border-t border-dashed border-slate-300">
                                                <h4 className="font-bold text-sm mb-2 text-orange-600">Sumber Referensi:</h4>
                                                <ul className="space-y-1">
                                                    {result.chunks.map((chunk: any, i: number) => (
                                                        chunk.web?.uri && (
                                                            <li key={i}>
                                                                <a href={chunk.web.uri} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                                                                    <Search size={10} /> {chunk.web.title || chunk.web.uri}
                                                                </a>
                                                            </li>
                                                        )
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className={`text-center ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                <div className="bg-slate-100/10 p-4 rounded-full inline-block mb-2">
                                    {mode === StudioMode.IMAGE ? <ImageIcon size={40} /> : 
                                    mode === StudioMode.VIDEO ? <Video size={40} /> :
                                    mode === StudioMode.AUDIO ? <Mic size={40} /> :
                                    mode === StudioMode.EDIT ? <Wand2 size={40} /> : <Search size={40} />}
                                </div>
                                <p>Hasil akan muncul di sini</p>
                            </div>
                        )}
                    </div>
                 </div>
               )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default StudioView;
