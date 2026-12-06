import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Cloud, Sparkles, Terminal } from 'lucide-react';
import { BackendHealth } from '../types/platform';

interface SplashScreenProps {
  health: BackendHealth | null;
  onFinish: () => void;
}

const BOOT_STEPS = [
  'Kurikulum Adaptif (Tahap 1–4)',
  'Sinkronisasi Progres Otomatis',
  'Python Sandbox & Socratic Mentor',
  'Siap Belajar AI Engineering!',
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ health, onFinish }) => {
  const [progress, setProgress] = useState(12);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => {
        setProgress(42);
        setStepIdx(1);
      }, 380),
      window.setTimeout(() => {
        setProgress(76);
        setStepIdx(2);
      }, 820),
      window.setTimeout(() => {
        setProgress(100);
        setStepIdx(3);
      }, 1300),
      window.setTimeout(() => {
        onFinish();
      }, 1950),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [onFinish]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[680px] nb-frame overflow-hidden">
        {/* Top Accent Strip */}
        <div className="bg-[#B8F338] border-b-[3px] border-black px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 bg-black text-[#B8F338] font-mono-tech font-bold text-xs">
              &lt;/&gt;
            </span>
            <span className="font-display text-lg text-black tracking-tight">AIENGINEERHUB</span>
          </div>
          <span className="bg-black text-white font-mono-tech text-[10px] font-bold px-2.5 py-1">
            V1.0 // READY
          </span>
        </div>

        {/* Center Hero Grid Body */}
        <div className="nb-grid-white p-6 sm:p-10 space-y-6">
          <div className="space-y-3">
            <span className="nb-status-badge">
              <Sparkles className="w-3.5 h-3.5" />
              <span>PROJECT-BASED AI ENGINEERING PLATFORM</span>
            </span>
            <h1 className="font-display text-3xl sm:text-5xl text-black leading-[0.98]">
              BELAJAR AI DENGAN
              <br />
              MEMBANGUN SISTEM NYATA.
            </h1>
            <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
              Dari Python &amp; PyTorch hingga RAG, AI Agents, dan MLOps — semua progres belajar
              Anda tersimpan secara otomatis di akun Anda.
            </p>
          </div>

          {/* Neo-Brutalist Boot Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono-tech text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#7B4BFF]" />
                {BOOT_STEPS[stepIdx]}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-5 bg-[#F4F4F4] border-[3px] border-black p-0.5">
              <div
                className="h-full bg-[#B8F338] border-r-2 border-black transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Live Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BOOT_STEPS.map((label, i) => {
              const ready = i <= stepIdx;
              return (
                <div
                  key={label}
                  className={`px-3 py-2 border-2 border-black font-mono-tech text-[11px] font-bold flex items-center gap-2 transition-colors ${
                    ready ? 'bg-white text-black nb-shadow-sm' : 'bg-[#F4F4F4] text-[#4A4A4A]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      ready ? 'text-[#7B4BFF]' : 'text-[#999]'
                    }`}
                  />
                  <span>{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Status & Skip Footer */}
        <div className="bg-[#FF7EB6] border-t-[3px] border-black px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-white border-2 border-black px-3 py-1.5 font-mono-tech text-[11px] font-bold">
            <Cloud className="w-3.5 h-3.5 text-[#7B4BFF]" />
            <span>
              {health?.ok ? 'SISTEM & AUTO-SYNC SIAP' : 'MENYIAPKAN SERVER...'}
            </span>
          </div>

          <button
            onClick={onFinish}
            className="nb-btn nb-btn-primary px-4 py-2 text-xs"
          >
            <span>MASUK SEKARANG</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
