import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
} from 'lucide-react';
import { CAPSTONE_PROJECTS, SANDBOX_LABS } from '../data/platformData';
import { AppView, SyncStatus, UserState } from '../types/platform';

interface GuidedFlowBarProps {
  currentView: AppView;
  userState: UserState;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  onNavigate: (view: AppView) => void;
  onOpenLab: (labId: string) => void;
  onOpenCapstone: (capstoneId: string) => void;
}

export const GuidedFlowBar: React.FC<GuidedFlowBarProps> = ({
  currentView,
  userState,
  syncStatus,
  lastSyncedAt,
  onNavigate,
  onOpenLab,
  onOpenCapstone,
}) => {
  const completedLabsCount = userState.completedLabs.length;
  const verifiedCapstonesCount = Object.values(userState.capstoneSubmissions).filter(
    (s) => s.verified
  ).length;

  const step1Done = userState.diagnosticCompleted;
  const step2Done = completedLabsCount > 0;
  const step3Done = verifiedCapstonesCount > 0;

  // Smart "Next Step" recommendation so users always know what to do next
  const nextLab =
    SANDBOX_LABS.find((l) => !userState.completedLabs.includes(l.id)) ?? SANDBOX_LABS[0];
  const nextCapstone =
    CAPSTONE_PROJECTS.find((c) => !userState.capstoneSubmissions[c.id]?.verified) ??
    CAPSTONE_PROJECTS[0];

  let nextActionLabel = 'LANGKAH 1: TES DIAGNOSTIK';
  let onNextAction = () => onNavigate('diagnostic');

  if (!step1Done) {
    nextActionLabel = 'MULAI LANGKAH 1: DIAGNOSTIK';
    onNextAction = () => onNavigate('diagnostic');
  } else if (completedLabsCount < SANDBOX_LABS.length) {
    nextActionLabel = `LANJUT: ${nextLab.code}`;
    onNextAction = () => onOpenLab(nextLab.id);
  } else if (verifiedCapstonesCount < CAPSTONE_PROJECTS.length) {
    nextActionLabel = `LANJUT: ${nextCapstone.code}`;
    onNextAction = () => onOpenCapstone(nextCapstone.id);
  } else {
    nextActionLabel = 'BAGIKAN PORTOFOLIO PUBLIK';
    onNextAction = () => onNavigate('portfolio');
  }

  const steps: {
    num: string;
    label: string;
    sub: string;
    done: boolean;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      num: '01',
      label: 'DIAGNOSTIK',
      sub: step1Done ? 'Selesai' : 'Mulai di sini',
      done: step1Done,
      active: currentView === 'diagnostic',
      onClick: () => onNavigate('diagnostic'),
    },
    {
      num: '02',
      label: 'LAB SANDBOX',
      sub: `${completedLabsCount}/${SANDBOX_LABS.length} Lulus`,
      done: step2Done,
      active: currentView === 'sandbox',
      onClick: () => onOpenLab(nextLab.id),
    },
    {
      num: '03',
      label: 'CAPSTONE',
      sub: `${verifiedCapstonesCount}/${CAPSTONE_PROJECTS.length} Verified`,
      done: step3Done,
      active: currentView === 'capstone',
      onClick: () => onOpenCapstone(nextCapstone.id),
    },
    {
      num: '04',
      label: 'PORTOFOLIO',
      sub: 'Siap CV',
      done: step3Done,
      active: currentView === 'portfolio',
      onClick: () => onNavigate('portfolio'),
    },
  ];

  const formattedTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div className="bg-[#F4F4F4] border-b-[3px] border-black px-4 sm:px-6 py-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
      {/* 4-Step Learning Flow Stepper */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono-tech text-[10px] font-bold uppercase text-[#4A4A4A] mr-1">
          ALUR BELAJAR:
        </span>
        {steps.map((s, idx) => (
          <React.Fragment key={s.num}>
            <button
              onClick={s.onClick}
              className={`px-2.5 py-1.5 border-2 border-black font-mono-tech text-[11px] font-bold cursor-pointer flex items-center gap-1.5 transition-all ${
                s.active
                  ? 'bg-black text-[#B8F338]'
                  : s.done
                  ? 'bg-[#B8F338] text-black nb-shadow-sm'
                  : 'bg-white text-black hover:bg-[#FF7EB6]'
              }`}
            >
              {s.done ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <span className="text-[#7B4BFF] font-bold">{s.num}</span>
              )}
              <span>{s.label}</span>
              <span
                className={`text-[10px] px-1 border border-black ${
                  s.active ? 'bg-[#7B4BFF] text-white' : 'bg-white text-black'
                }`}
              >
                {s.sub}
              </span>
            </button>
            {idx < steps.length - 1 && (
              <ArrowRight className="w-3.5 h-3.5 text-black hidden sm:inline shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Right: Live Auto-Save Badge + Smart Next CTA */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <div
          className={`px-2.5 py-1.5 border-2 border-black font-mono-tech text-[11px] font-bold inline-flex items-center gap-1.5 ${
            syncStatus === 'error'
              ? 'bg-[#FF7EB6] text-black'
              : 'bg-white text-black'
          }`}
          title="Status penyimpanan progres otomatis"
        >
          {syncStatus === 'syncing' ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7B4BFF]" />
              <span>MENYIMPAN...</span>
            </>
          ) : syncStatus === 'error' ? (
            <>
              <CloudOff className="w-3.5 h-3.5 text-black" />
              <span>GAGAL MENYIMPAN</span>
            </>
          ) : (
            <>
              <Cloud className="w-3.5 h-3.5 text-[#7B4BFF]" />
              <span>
                TERSIMPAN OTOMATIS{formattedTime ? ` · ${formattedTime}` : ''}
              </span>
            </>
          )}
        </div>

        <button
          onClick={onNextAction}
          className="nb-btn nb-btn-primary px-3 py-1.5 text-[11px]"
        >
          <span>{nextActionLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
