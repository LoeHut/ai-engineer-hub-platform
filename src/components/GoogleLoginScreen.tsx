import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cloud,
  Code2,
  Compass,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BackendHealth } from '../types/platform';
import { AuthResponse, loginWithGoogleApi } from '../utils/apiClient';

interface GoogleLoginScreenProps {
  health: BackendHealth | null;
  onAuthenticated: (auth: AuthResponse) => void;
}

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Tes Diagnostik (5–10 mnt)',
    desc: 'Petakan level awalmu dan lewati materi dasar yang sudah dikuasai.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Hands-On Sandbox + AI Mentor',
    desc: 'Tulis & uji kode Python, PyTorch, RAG, dan Guardrails langsung di browser.',
    icon: Code2,
  },
  {
    step: '03',
    title: 'Capstone Hybrid Auto-Grader',
    desc: 'Kirim proyek produksi untuk dinilai otomatis (Unit Test + LLM-as-a-Judge).',
    icon: Award,
  },
  {
    step: '04',
    title: 'Auto-Save & Portofolio Publik',
    desc: 'Semua progres & lencana tersimpan otomatis dan siap dibagikan ke perekrut.',
    icon: ShieldCheck,
  },
];

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: { theme?: string; size?: string; width?: number; text?: string }
          ) => void;
        };
      };
    };
  }
}

export const GoogleLoginScreen: React.FC<GoogleLoginScreenProps> = ({
  health,
  onAuthenticated,
}) => {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  useEffect(() => {
    if (!clientId || !googleBtnRef.current) return;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            setLoading(true);
            setError(null);
            try {
              const auth = await loginWithGoogleApi({ credential: response.credential });
              onAuthenticated(auth);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.');
            } finally {
              setLoading(false);
            }
          },
        });
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          width: 340,
          text: 'continue_with',
        });
      }
    };
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [clientId, onAuthenticated]);

  const handleGoogleAccountLogin = async (email: string, name: string) => {
    setLoading(true);
    setError(null);
    try {
      const auth = await loginWithGoogleApi({ email, name });
      onAuthenticated(auth);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.includes('@')) {
      setError('Masukkan alamat email Google yang valid (contoh: nama@gmail.com).');
      emailInputRef.current?.focus();
      return;
    }
    const derivedName = customName.trim() || customEmail.split('@')[0];
    handleGoogleAccountLogin(customEmail, derivedName);
  };

  return (
    <div className="min-h-screen py-6 px-3 sm:py-10 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-[1160px] nb-frame">
        {/* Top Brand Bar */}
        <div className="flex items-stretch justify-between border-b-[3px] border-black bg-white">
          <div className="flex items-center gap-2.5 px-5 py-3.5 bg-[#B8F338] border-r-[3px] border-black">
            <span className="inline-flex items-center justify-center w-7 h-7 bg-black text-[#B8F338] font-mono-tech font-bold text-xs">
              &lt;/&gt;
            </span>
            <span className="font-display text-sm sm:text-base text-black">AIENGINEERHUB</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-[#F4F4F4] font-mono-tech text-[11px] font-bold">
            <Cloud className="w-3.5 h-3.5 text-[#7B4BFF]" />
            <span>{health?.ok ? 'AUTO-SYNC ONLINE' : 'MENGHUBUNGKAN SERVER...'}</span>
          </div>
        </div>

        {/* Main 50/50 Neo-Brutalist Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left: Clear 4-Step Program Flow Onboarding */}
          <div className="nb-grid-white p-6 sm:p-10 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black flex flex-col justify-between gap-7">
            <div className="space-y-4">
              <span className="nb-status-badge">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ALUR BELAJAR TERSTRUKTUR</span>
              </span>
              <h1 className="font-display text-3xl sm:text-4xl text-black leading-[1.02]">
                MULAI PERJALANAN
                <br />
                AI ENGINEER ANDA.
              </h1>
              <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                Masuk dengan akun Google Anda agar seluruh hasil tes diagnostik, kode latihan
                sandbox, kredit LLM Proxy, dan proyek Capstone tersimpan otomatis dan dapat
                dilanjutkan kapan saja.
              </p>
            </div>

            <div className="space-y-3">
              <div className="font-mono-tech text-[11px] font-bold uppercase text-[#7B4BFF]">
                4 LANGKAH JELAS MENUJU PORTOFOLIO AI:
              </div>
              {JOURNEY_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="bg-white border-2 border-black p-3.5 nb-shadow-sm flex items-start gap-3"
                  >
                    <div className="w-9 h-9 bg-[#B8F338] border-2 border-black flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-black" />
                    </div>
                    <div>
                      <div className="font-mono-tech text-xs font-bold text-black">
                        <span className="text-[#7B4BFF] mr-1.5">{item.step}.</span>
                        {item.title}
                      </div>
                      <p className="font-mono-tech text-[11px] text-[#4A4A4A] mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Solid Pink + Offset Lime Card + Clean Google Sign-In Form */}
          <div className="bg-[#FF7EB6] p-6 sm:p-10 flex items-center justify-center">
            <div className="relative w-full max-w-[440px]">
              <div className="absolute inset-0 bg-[#B8F338] border-[3px] border-black translate-x-3 -translate-y-3" />

              <div className="relative bg-white border-[3px] border-black p-6 sm:p-7 nb-shadow-lg space-y-5">
                <div className="space-y-1.5 border-b-2 border-black pb-4">
                  <span className="bg-black text-[#B8F338] font-mono-tech text-[10px] font-bold px-2 py-0.5">
                    GOOGLE ACCOUNT SIGN-IN
                  </span>
                  <h2 className="font-display text-2xl text-black pt-1">MASUK KE PLATFORM</h2>
                  <p className="font-mono-tech text-xs text-[#4A4A4A]">
                    Gunakan akun Google Anda agar seluruh progres pembelajaran tersimpan otomatis.
                  </p>
                </div>

                {error && (
                  <div className="p-3 bg-[#FF7EB6] border-2 border-black font-mono-tech text-xs font-bold text-black">
                    ⚠ {error}
                  </div>
                )}

                {/* Real Google OAuth Button if VITE_GOOGLE_CLIENT_ID is configured */}
                {clientId && <div ref={googleBtnRef} className="flex justify-center" />}

                {/* Clean Google Sign-In Form */}
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="google-email"
                      className="block font-mono-tech text-[11px] font-bold uppercase text-black"
                    >
                      EMAIL AKUN GOOGLE
                    </label>
                    <input
                      id="google-email"
                      ref={emailInputRef}
                      type="email"
                      required
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      placeholder="nama.anda@gmail.com"
                      className="w-full px-3.5 py-2.5 border-2 border-black bg-[#F4F4F4] focus:bg-white font-mono-tech text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="google-name"
                      className="block font-mono-tech text-[11px] font-bold uppercase text-black"
                    >
                      NAMA LENGKAP (OPSIONAL)
                    </label>
                    <input
                      id="google-name"
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Nama untuk profil & portofolio"
                      className="w-full px-3.5 py-2.5 border-2 border-black bg-[#F4F4F4] focus:bg-white font-mono-tech text-xs outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="nb-btn nb-btn-primary w-full py-3.5 px-4 text-xs sm:text-sm"
                  >
                    {/* Official Google Multi-Color G SVG */}
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                      />
                      <path
                        fill="#34A853"
                        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                      />
                    </svg>
                    <span>{loading ? 'MEMPROSES LOGIN...' : 'MASUK DENGAN GOOGLE'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </form>

                <div className="pt-3 border-t-2 border-black/15 flex items-center justify-between font-mono-tech text-[10px] text-[#4A4A4A]">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#7B4BFF]" />
                    Progres tersimpan otomatis
                  </span>
                  <span>{health?.userCount ?? 0} pengguna aktif</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
