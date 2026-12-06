import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  CAPSTONE_PROJECTS,
  CURRICULUM_STAGES,
  PERSONAS,
  SANDBOX_LABS,
  TECH_STACK_ITEMS,
} from '../data/platformData';
import { AppView, PersonaId, UserState } from '../types/platform';

interface OverviewPageProps {
  userState: UserState;
  onNavigate: (view: AppView) => void;
  onSelectPersona: (persona: PersonaId) => void;
  onOpenLab: (labId: string) => void;
  onOpenCapstone: (capstoneId: string) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  userState,
  onNavigate,
  onSelectPersona,
  onOpenLab,
  onOpenCapstone,
}) => {
  const [carouselIdx, setCarouselIdx] = useState(0);

  const activeCapstone = CAPSTONE_PROJECTS[carouselIdx];
  const activePersona = PERSONAS.find((p) => p.id === userState.persona) ?? PERSONAS[0];
  const verifiedCapstonesCount = Object.values(userState.capstoneSubmissions).filter(
    (s) => s.verified
  ).length;

  const prevCapstone = () => {
    setCarouselIdx((i) => (i === 0 ? CAPSTONE_PROJECTS.length - 1 : i - 1));
  };
  const nextCapstone = () => {
    setCarouselIdx((i) => (i === CAPSTONE_PROJECTS.length - 1 ? 0 : i + 1));
  };

  return (
    <div className="w-full">
      {/* SECTION 2: HERO SECTION (50% | 50%) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-b-[3px] border-black">
        {/* Hero Left: White + Technical Grid Pattern */}
        <div className="nb-grid-white p-6 sm:p-10 lg:p-12 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 nb-status-badge">
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>PROJECT-BASED AI LEARNING PLATFORM</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[58px] leading-[0.98] text-black">
              BUILD &amp; SHIP
              <br />
              PRODUCTION AI
              <br />
              SYSTEMS.
            </h1>

            <p className="font-mono-tech text-sm sm:text-[15px] leading-relaxed text-[#4A4A4A] max-w-xl">
              Dari Python &amp; PyTorch dasar hingga arsitektur <strong className="text-black">RAG, AI Agents, Evaluation &amp; MLOps</strong>. Menulis kode langsung di browser sandbox tanpa repot instalasi CUDA, dibimbing <strong className="text-black">Socratic AI Mentor</strong>, dan otomatis terverifikasi ke Portofolio Publik.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                onClick={() => onNavigate('diagnostic')}
                className="nb-btn nb-btn-primary px-5 py-3.5 text-xs sm:text-sm"
              >
                <span>START DIAGNOSTIC</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('sandbox')}
                className="nb-btn nb-btn-secondary px-5 py-3.5 text-xs sm:text-sm"
              >
                <span>OPEN CODING SANDBOX</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Persona Selector (PRD User Personas) */}
          <div className="pt-4 border-t-2 border-black/15 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#4A4A4A]">
                SELECT LEARNING PERSONA:
              </span>
              <span className="font-mono-tech text-[11px] font-bold bg-[#B8F338] border border-black px-2 py-0.5">
                {activePersona.fastTrackLabel}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PERSONAS.map((p) => {
                const selected = userState.persona === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => onSelectPersona(p.id)}
                    className={`px-3 py-1.5 font-mono-tech text-xs font-bold border-2 border-black cursor-pointer transition-all ${
                      selected
                        ? 'bg-black text-[#B8F338] shadow-none translate-x-[2px] translate-y-[2px]'
                        : 'bg-white text-black nb-shadow-sm hover:bg-[#F4F4F4]'
                    }`}
                  >
                    {p.shortLabel}
                  </button>
                );
              })}
            </div>
            <p className="font-mono-tech text-xs text-[#4A4A4A]">{activePersona.goal}</p>
          </div>
        </div>

        {/* Hero Right: Solid Pink + Offset Lime Frame + Overlapping Purple Code Card */}
        <div className="bg-[#FF7EB6] p-6 sm:p-10 lg:p-12 flex items-center justify-center relative overflow-hidden min-h-[480px]">
          <div className="absolute top-4 left-4 font-mono-tech text-[11px] font-bold bg-white border-2 border-black px-2.5 py-1 nb-shadow-sm">
            TIME-TO-FIRST-RUN: &lt; 3 MIN
          </div>
          <div className="absolute top-4 right-4 font-mono-tech text-[11px] font-bold bg-[#B8F338] border-2 border-black px-2.5 py-1 nb-shadow-sm">
            ZERO GPU SETUP
          </div>

          <div className="relative w-full max-w-[460px] mt-10 mb-6 sm:mb-28">
            {/* Offset Lime Backing Frame */}
            <div className="absolute inset-0 bg-[#B8F338] border-[3px] border-black translate-x-3.5 -translate-y-3.5" />

            {/* Main Framed Architecture / Live Lab Visual */}
            <div className="relative bg-white border-[3px] border-black p-5 pb-6 nb-shadow-lg">
              <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-black">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  <span className="font-mono-tech text-xs font-bold uppercase">
                    SANDBOX_RUNTIME :: EPHEMERAL_VM
                  </span>
                </div>
                <span className="px-2 py-0.5 bg-[#B8F338] border border-black font-mono-tech text-[10px] font-bold">
                  LIVE
                </span>
              </div>

              <div className="space-y-2.5 font-mono-tech text-xs">
                <div className="flex items-center justify-between p-2.5 bg-[#F4F4F4] border-2 border-black">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#7B4BFF]" />
                    <span className="font-bold">01. ADAPTIVE CURRICULUM</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#4A4A4A]">4 STAGES</span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-[#F4F4F4] border-2 border-black">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-black" />
                    <span className="font-bold">02. MANAGED LLM PROXY</span>
                  </div>
                  <span className="text-[11px] font-bold bg-[#B8F338] border border-black px-1.5">
                    {userState.llmCreditsRemaining} CR
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-[#F4F4F4] border-2 border-black">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#7B4BFF]" />
                    <span className="font-bold">03. HYBRID AUTO-GRADER</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#4A4A4A]">UNIT + JUDGE</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t-2 border-black flex items-center justify-between text-[11px] font-mono-tech">
                <span className="text-[#4A4A4A]">VERIFIED CAPSTONES</span>
                <span className="font-bold">
                  {verifiedCapstonesCount} / {CAPSTONE_PROJECTS.length} PUBLISHED
                </span>
              </div>
            </div>

            {/* Overlapping Purple Code Snippet Card (Anchored cleanly below content) */}
            <div className="relative sm:absolute sm:-bottom-32 sm:-right-4 mt-4 sm:mt-0 w-full sm:w-[325px] bg-[#7B4BFF] text-white border-[3px] border-black p-3.5 nb-shadow">
              <div className="flex items-center justify-between mb-1.5 pb-1.5 border-b border-white/30 font-code text-[11px]">
                <span className="text-[#B8F338] font-bold">&gt; pipeline.ts</span>
                <span className="text-white/80">AUTO-VERIFIED</span>
              </div>
              <pre className="font-code text-[11px] leading-snug overflow-x-auto m-0">
{`const aiEngineer = {
  stack: ["PyTorch", "RAG", "FastAPI"],
  mentor: "Socratic_Mode",
  eval: { faithfulness: 0.94 },
  deploy: () => "PORTFOLIO_LIVE"
};`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SKILLS / PRE-INSTALLED STACK STRIP (15% | 85%) */}
      <section className="grid grid-cols-1 md:grid-cols-[180px_1fr] border-b-[3px] border-black">
        <div className="bg-[#7B4BFF] text-white px-6 py-4 border-b-[3px] md:border-b-0 md:border-r-[3px] border-black flex items-center justify-between md:justify-center gap-2">
          <span className="font-display text-sm tracking-wide">SANDBOX STACK</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </div>
        <div className="bg-[#F4F4F4] px-5 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {TECH_STACK_ITEMS.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 bg-white border-2 border-black px-3 py-1.5 nb-shadow-sm"
              >
                <span className="font-mono-tech text-xs font-bold whitespace-nowrap">{item.name}</span>
                <span className="text-[9px] font-mono-tech font-bold bg-[#B8F338] border border-black px-1 shrink-0">
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: FEATURED CAPSTONE PROJECTS & VERIFIED PROGRESS (70% | 30%) */}
      <section className="grid grid-cols-1 lg:grid-cols-[7fr_3fr] border-b-[3px] border-black">
        {/* Left 70%: Featured Capstone Projects Carousel */}
        <div className="bg-white p-6 sm:p-8 lg:p-10 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-mono-tech text-[11px] font-bold text-[#7B4BFF] uppercase">
                NORTH STAR METRIC // VERIFIED SHIPPABLE AI
              </span>
              <h2 className="font-display text-2xl sm:text-3xl text-black mt-0.5">
                CAPSTONE PROJECTS
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => onNavigate('capstone')}
                className="nb-btn nb-btn-secondary px-3.5 py-2 text-xs"
              >
                <span>ALL CAPSTONES</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={prevCapstone}
                className="nb-icon-btn bg-[#FF7EB6]"
                aria-label="Previous Capstone Project"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextCapstone}
                className="nb-icon-btn bg-[#FF7EB6]"
                aria-label="Next Capstone Project"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="nb-card p-5 sm:p-6 bg-white">
            <div className="bg-[#FF7EB6] border-2 border-black p-4 sm:p-5 mb-5">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <span className="bg-black text-[#B8F338] font-mono-tech text-[11px] font-bold px-2.5 py-1">
                  {activeCapstone.code} · STAGE 0{activeCapstone.stage}
                </span>
                {userState.capstoneSubmissions[activeCapstone.id]?.verified ? (
                  <span className="inline-flex items-center gap-1.5 bg-[#B8F338] border-2 border-black px-2.5 py-0.5 font-mono-tech text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> VERIFIED IN PORTFOLIO
                  </span>
                ) : (
                  <span className="bg-white border-2 border-black px-2.5 py-0.5 font-mono-tech text-[11px] font-bold">
                    READY FOR AUTO-GRADER
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                {activeCapstone.architectureBlocks.map((block, idx) => (
                  <div
                    key={block.layer}
                    className="bg-white border-2 border-black p-3 nb-shadow-sm flex flex-col justify-between"
                  >
                    <span className="font-mono-tech text-[10px] font-bold text-[#7B4BFF]">
                      0{idx + 1} // {block.layer}
                    </span>
                    <span className="font-display text-xs text-black mt-1">{block.component}</span>
                    <span className="font-mono-tech text-[11px] text-[#4A4A4A] mt-1">
                      {block.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-3 flex-1">
                <h3 className="font-display text-2xl text-black">{activeCapstone.title}</h3>
                <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                  {activeCapstone.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {activeCapstone.tags.map((tag) => (
                    <span key={tag} className="nb-tag">
                      {tag}
                    </span>
                  ))}
                  {activeCapstone.targetMetrics.map((m) => (
                    <span
                      key={m.label}
                      className="inline-flex items-center bg-[#F4F4F4] border-[1.5px] border-black px-2 py-0.5 font-mono-tech text-[11px] font-bold"
                    >
                      {m.label}: <span className="text-[#7B4BFF] ml-1">{m.target}</span>
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onOpenCapstone(activeCapstone.id)}
                className="nb-btn nb-btn-primary px-4 py-3 text-xs shrink-0"
              >
                <span>OPEN AUTO-GRADER</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            {CAPSTONE_PROJECTS.map((cap, idx) => (
              <button
                key={cap.id}
                onClick={() => setCarouselIdx(idx)}
                aria-label={`Show ${cap.title}`}
                className={`h-3.5 border-2 border-black cursor-pointer transition-all ${
                  idx === carouselIdx ? 'w-9 bg-black' : 'w-3.5 bg-white hover:bg-[#FF7EB6]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right 30%: Lime Column — Verified Credentials */}
        <div className="bg-[#B8F338] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <span className="font-mono-tech text-[11px] font-bold uppercase text-black/80">
                PORTFOLIO &amp; TELEMETRY
              </span>
              <h2 className="font-display text-2xl text-black mt-0.5">VERIFIED CREDENTIALS</h2>
            </div>

            <div className="nb-card p-4 bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] font-bold bg-[#7B4BFF] text-white px-2 py-0.5">
                  CERT 01 // DIAGNOSTIC
                </span>
                <span className="font-mono-tech text-xs font-bold">
                  {userState.diagnosticCompleted ? 'COMPLETED' : 'PENDING'}
                </span>
              </div>
              <p className="font-mono-tech text-xs font-bold text-black">
                Adaptive Skill Placement
              </p>
              <p className="font-mono-tech text-[11px] text-[#4A4A4A]">
                {userState.diagnosticCompleted
                  ? 'Jalur kurikulum telah disesuaikan otomatis dengan hasil evaluasi Anda.'
                  : 'Ikuti kuis 10 menit untuk melewati materi yang sudah Anda kuasai.'}
              </p>
            </div>

            <div className="nb-card p-4 bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] font-bold bg-[#FF7EB6] text-black border border-black px-2 py-0.5">
                  CERT 02 // LABS
                </span>
                <span className="font-mono-tech text-xs font-bold">
                  {userState.completedLabs.length}/{SANDBOX_LABS.length} PASS
                </span>
              </div>
              <p className="font-mono-tech text-xs font-bold text-black">
                Hands-On Python &amp; LLM Labs
              </p>
              <div className="w-full h-3 bg-[#F4F4F4] border-2 border-black">
                <div
                  className="h-full bg-[#7B4BFF] transition-all"
                  style={{
                    width: `${Math.round(
                      (userState.completedLabs.length / SANDBOX_LABS.length) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="nb-card p-4 bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] font-bold bg-black text-[#B8F338] px-2 py-0.5">
                  CERT 03 // CAPSTONE
                </span>
                <span className="font-mono-tech text-xs font-bold">
                  {verifiedCapstonesCount}/{CAPSTONE_PROJECTS.length} LIVE
                </span>
              </div>
              <p className="font-mono-tech text-xs font-bold text-black">
                Public Verified Portfolio
              </p>
              <p className="font-mono-tech text-[11px] text-[#4A4A4A]">
                URL publik khusus menampilkan arsitektur, metrik SLA, dan skor Auto-Grader.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('portfolio')}
            className="nb-btn nb-btn-secondary w-full py-3 text-xs"
          >
            <span>VIEW PUBLIC PORTFOLIO</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* SECTION 5: 4-STAGE ADAPTIVE CURRICULUM ROADMAP & CTA (20% | 50% | 30%) */}
      <section className="grid grid-cols-1 lg:grid-cols-[2fr_5fr_3fr]">
        <div className="bg-[#FF7EB6] p-6 lg:p-8 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black flex flex-row lg:flex-col items-center lg:items-start justify-between">
          <div className="space-y-2">
            <span className="inline-block bg-black text-white font-mono-tech text-[10px] font-bold px-2 py-0.5">
              4-STAGE TRACK
            </span>
            <h2 className="font-display text-2xl xl:text-3xl leading-tight text-black">
              ADAPTIVE
              <br className="hidden lg:block" /> ROADMAP
            </h2>
          </div>
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold">
            <span>ZERO TO MLOPS</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 lg:p-10 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black">
          <div className="relative pl-6 border-l-[3px] border-black space-y-7">
            {CURRICULUM_STAGES.map((st) => {
              const stageLabsDone = st.labIds.filter((id) =>
                userState.completedLabs.includes(id)
              ).length;
              const diagScore = userState.diagnosticScores[st.stage];
              const isFastTracked = diagScore !== undefined && diagScore >= 80;
              const firstLabId = st.labIds[0];

              return (
                <div key={st.stage} className="relative">
                  <span
                    className={`absolute -left-[33px] top-1 w-4 h-4 border-2 border-black ${
                      stageLabsDone === st.labIds.length || isFastTracked
                        ? 'bg-[#B8F338]'
                        : 'bg-black'
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-bold text-[#7B4BFF]">
                      {st.code} · {st.duration}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isFastTracked && (
                        <span className="bg-[#B8F338] border border-black px-2 py-0.5 font-mono-tech text-[10px] font-bold">
                          FAST-TRACKED ({diagScore}%)
                        </span>
                      )}
                      <span className="bg-[#F4F4F4] border border-black px-2 py-0.5 font-mono-tech text-[10px] font-bold">
                        LABS: {stageLabsDone}/{st.labIds.length}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-lg sm:text-xl text-black mt-1">{st.title}</h3>
                  <p className="font-mono-tech text-xs text-[#4A4A4A] mt-1">{st.subtitle}</p>

                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {st.topics.map((topic) => (
                      <span key={topic} className="nb-tag text-[11px]">
                        {topic}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => onOpenLab(firstLabId)}
                      className="nb-btn nb-btn-secondary px-3 py-1.5 text-[11px]"
                    >
                      <span>LAUNCH STAGE LAB</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {st.capstoneId && (
                      <button
                        onClick={() => onOpenCapstone(st.capstoneId!)}
                        className="nb-btn nb-btn-pink px-3 py-1.5 text-[11px]"
                      >
                        <span>CAPSTONE</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-5 border-t-2 border-black">
            <button
              onClick={() => onNavigate('skill-tree')}
              className="nb-btn nb-btn-secondary px-5 py-3 text-xs"
            >
              <span>EXPLORE INTERACTIVE SKILL TREE</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right 30%: Purple Grid CTA Block with Pink Starburst */}
        <div className="nb-grid-purple p-7 sm:p-9 text-white flex flex-col justify-between gap-8 relative overflow-hidden min-h-[320px]">
          <div className="relative z-10 space-y-4">
            <span className="inline-block bg-[#B8F338] text-black border-2 border-black px-2.5 py-1 font-mono-tech text-[11px] font-bold">
              FREE MANAGED SANDBOX
            </span>
            <h2 className="font-display text-3xl sm:text-[34px] leading-[1.03] text-white">
              LET&apos;S BUILD PRODUCTION AI TOGETHER.
            </h2>
            <p className="font-mono-tech text-xs sm:text-sm text-white/90 leading-relaxed">
              Mulai tes diagnostik 10 menit untuk memetakan level Anda, lewati materi dasar yang sudah dikuasai, dan jalankan skrip AI pertama dalam &lt; 3 menit.
            </p>
          </div>

          <div className="relative z-10 space-y-3">
            <button
              onClick={() => onNavigate('diagnostic')}
              className="nb-btn nb-btn-secondary w-full py-3.5 text-xs sm:text-sm"
            >
              <span>START DIAGNOSTIC NOW</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <svg
            viewBox="0 0 120 120"
            className="w-28 h-28 absolute -bottom-7 -right-7 pointer-events-none"
            aria-hidden="true"
          >
            <polygon
              points="60,4 72,38 108,24 86,54 118,74 82,78 92,114 60,90 28,114 38,78 2,74 34,54 12,24 48,38"
              fill="#FF7EB6"
              stroke="#000000"
              strokeWidth="4"
            />
          </svg>
        </div>
      </section>
    </div>
  );
};
