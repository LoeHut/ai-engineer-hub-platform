import React, { useState } from 'react';
import { ArrowRight, LogOut, Menu, Terminal, X, Zap } from 'lucide-react';
import { AppView, AuthAccount } from '../types/platform';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  creditsRemaining: number;
  verifiedCount: number;
  account: AuthAccount;
  onLogout: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'overview', label: 'BERANDA' },
  { id: 'sandbox', label: 'SANDBOX' },
  { id: 'capstone', label: 'CAPSTONE' },
  { id: 'skill-tree', label: 'SKILL TREE' },
  { id: 'portfolio', label: 'PORTOFOLIO' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  creditsRemaining,
  verifiedCount,
  account,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  const initials = account.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="w-full border-b-[3px] border-black bg-white sticky top-0 z-40">
      <div className="flex items-stretch justify-between min-h-[64px]">
        {/* Left: Lime Logo Box */}
        <button
          onClick={() => handleNav('overview')}
          className="flex items-center gap-2.5 px-4 sm:px-5 bg-[#B8F338] border-r-[3px] border-black cursor-pointer hover:bg-[#c8f85c] transition-colors shrink-0"
          aria-label="AIEngineerHub Home"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 bg-black text-[#B8F338] font-mono-tech font-bold text-xs">
            &lt;/&gt;
          </span>
          <span className="font-display text-sm sm:text-base tracking-tight text-black">
            AIENGINEERHUB
          </span>
        </button>

        {/* Center: Desktop Nav Links */}
        <nav className="hidden lg:flex items-center justify-center gap-1 px-3 flex-1 bg-white">
          {NAV_ITEMS.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`px-2.5 xl:px-3 py-2 font-mono-tech text-xs font-bold tracking-wider uppercase cursor-pointer transition-all border-2 ${
                  active
                    ? 'bg-black text-[#B8F338] border-black'
                    : 'bg-white text-black border-transparent hover:border-black hover:bg-[#F4F4F4]'
                }`}
              >
                {item.label}
                {item.id === 'portfolio' && verifiedCount > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-[#FF7EB6] text-black text-[10px] border border-black">
                    {verifiedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Credits + Google Account + Logout */}
        <div className="hidden lg:flex items-stretch shrink-0">
          <div
            className="flex items-center gap-1.5 px-3 border-l-[2px] border-black bg-[#F4F4F4] text-[11px] font-mono-tech font-bold"
            title="Kuota Kredit Managed LLM Proxy"
          >
            <Zap className="w-3.5 h-3.5 text-[#7B4BFF] fill-[#7B4BFF]" />
            <span>{creditsRemaining} CR</span>
          </div>

          <button
            onClick={() => handleNav('portfolio')}
            className="flex items-center gap-2 px-3 border-l-[2px] border-black bg-white hover:bg-[#F4F4F4] cursor-pointer text-left max-w-[200px]"
            title={`Signed in via Google: ${account.email}`}
          >
            <span className="w-7 h-7 bg-[#7B4BFF] text-white border-2 border-black font-display text-[11px] flex items-center justify-center shrink-0">
              {initials}
            </span>
            <div className="min-w-0 leading-tight">
              <div className="font-mono-tech text-[11px] font-bold text-black truncate">
                {account.name}
              </div>
              <div className="font-mono-tech text-[9px] text-[#4A4A4A] truncate">
                {account.email}
              </div>
            </div>
          </button>

          <button
            onClick={() => handleNav('diagnostic')}
            className={`flex items-center gap-1.5 px-4 border-l-[3px] border-black font-mono-tech text-xs font-bold uppercase cursor-pointer transition-colors ${
              currentView === 'diagnostic'
                ? 'bg-black text-[#B8F338]'
                : 'bg-[#7B4BFF] text-white hover:bg-[#6635f2]'
            }`}
          >
            <span>DIAGNOSTIK</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onLogout}
            className="flex items-center justify-center px-3.5 border-l-[3px] border-black bg-[#FF7EB6] hover:bg-[#ff65a8] text-black cursor-pointer"
            title="Keluar / Ganti Akun Google"
            aria-label="Keluar dari Akun Google"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2 pr-3">
          <button
            onClick={() => handleNav('sandbox')}
            className="nb-icon-btn bg-[#B8F338]"
            aria-label="Open Coding Sandbox"
          >
            <Terminal className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="nb-icon-btn bg-white"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t-[3px] border-black bg-white">
          <div className="px-5 py-3 bg-[#F4F4F4] border-b-2 border-black flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-mono-tech text-xs font-bold text-black truncate">
                {account.name}
              </div>
              <div className="font-mono-tech text-[10px] text-[#4A4A4A] truncate">
                Google: {account.email}
              </div>
            </div>
            <span className="px-2 py-0.5 bg-[#B8F338] border border-black font-mono-tech text-[10px] font-bold shrink-0">
              {creditsRemaining} CR
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y-2 divide-black">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-5 py-3.5 font-mono-tech text-sm font-bold uppercase flex items-center justify-between ${
                  currentView === item.id ? 'bg-[#B8F338] text-black' : 'bg-white text-black'
                }`}
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ))}
            <button
              onClick={() => handleNav('diagnostic')}
              className="w-full text-left px-5 py-3.5 font-mono-tech text-sm font-bold uppercase bg-[#7B4BFF] text-white flex items-center justify-between"
            >
              <span>TES DIAGNOSTIK</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setMobileOpen(false);
                onLogout();
              }}
              className="w-full text-left px-5 py-3.5 font-mono-tech text-sm font-bold uppercase bg-[#FF7EB6] text-black flex items-center justify-between"
            >
              <span>KELUAR / GANTI AKUN GOOGLE</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
