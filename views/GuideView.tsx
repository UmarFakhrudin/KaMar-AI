import React from 'react';
import StepCard from '../components/StepCard';
import { AlertCircle, ShieldCheck, Flame } from 'lucide-react';

const GuideView: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="text-center mb-12">
        <div className="inline-block p-3 rounded-full bg-white/10 mb-4 border border-white/20 backdrop-blur-md">
           <Flame size={40} className="text-white animate-pulse" fill="currentColor" />
        </div>
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">Dapatkan Kunci API Anda</h2>
        <p className="text-orange-100 text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Selamat datang di <strong>KaMar AI Studio</strong>. Ikuti panduan sederhana ini untuk menghubungkan aplikasi Anda dengan kecerdasan buatan Google.
        </p>
      </div>

      <div className="space-y-4">
        <StepCard number={1} title="Masuk ke Google AI Studio" link="https://aistudio.google.com/">
          <p>
            Akses portal resmi developer di <span className="font-bold text-orange-600">aistudio.google.com</span>. 
            Gunakan akun Google Anda untuk login.
          </p>
        </StepCard>

        <StepCard number={2} title="Tombol 'Get API Key'">
          <p className="mb-3">
            Di menu navigasi kiri, cari tombol biru besar atau menu bertuliskan <span className="font-mono bg-slate-200 px-2 py-0.5 rounded text-slate-800">Get API key</span>.
          </p>
          <div className="bg-orange-50 border-l-4 border-orange-500 rounded-r-lg p-3 text-sm text-orange-900 flex gap-2">
             <AlertCircle size={18} className="shrink-0 mt-0.5 text-orange-600" />
             <p>Setujui "Terms of Service" jika diminta untuk pertama kali.</p>
          </div>
        </StepCard>

        <StepCard number={3} title="Buat Project Baru">
          <p>
            Klik <span className="font-bold text-orange-600">Create API key</span>. Pilih opsi:
          </p>
          <div className="mt-3 grid gap-2">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-900">Opsi 1 (Termudah):</span> Create API key in new project.
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 opacity-70">
                <span className="font-bold text-slate-900">Opsi 2:</span> Gunakan project Google Cloud yang sudah ada.
            </div>
          </div>
        </StepCard>

        <StepCard number={4} title="Simpan Kode API">
          <p className="mb-4">
            Salin kode yang muncul (berawalan <code>AIza...</code>). Ini adalah kunci rahasia aplikasi Anda.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 shadow-sm">
            <h4 className="flex items-center gap-2 font-bold text-red-700 mb-2">
              <ShieldCheck size={20} />
              Peringatan Keamanan
            </h4>
            <p className="text-red-900 text-sm">
              Jangan bagikan kode ini di publik (Facebook, GitHub, dll). Simpan di file <code>.env</code> lokal Anda.
            </p>
          </div>
        </StepCard>
      </div>
    </div>
  );
};

export default GuideView;