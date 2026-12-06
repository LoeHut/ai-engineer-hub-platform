import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Terminal,
  XCircle,
  Zap,
} from 'lucide-react';
import { SANDBOX_LABS } from '../data/platformData';
import { LabEvaluation, SandboxLab, UserState } from '../types/platform';
import {
  evaluateLabCode,
  generateSocraticReply,
  runManagedLlmProxy,
} from '../utils/sandboxEvaluator';

interface SandboxViewProps {
  userState: UserState;
  activeLabId: string;
  onSelectLab: (labId: string) => void;
  onSaveDraft: (labId: string, code: string) => void;
  onMarkLabComplete: (labId: string) => void;
  onSpendCredits: (amount: number) => void;
}

interface MentorMessage {
  role: 'mentor' | 'user';
  text: string;
}

export const SandboxView: React.FC<SandboxViewProps> = ({
  userState,
  activeLabId,
  onSelectLab,
  onSaveDraft,
  onMarkLabComplete,
  onSpendCredits,
}) => {
  const lab: SandboxLab =
    SANDBOX_LABS.find((l) => l.id === activeLabId) ?? SANDBOX_LABS[0];

  const [code, setCode] = useState<string>(
    userState.labCodeDrafts[lab.id] ?? lab.starterCode
  );
  const [evaluation, setEvaluation] = useState<LabEvaluation | null>(null);
  const [terminalTab, setTerminalTab] = useState<'tests' | 'proxy'>('tests');
  const [hintStep, setHintStep] = useState(0);
  const [mentorInput, setMentorInput] = useState('');
  const [mentorMessages, setMentorMessages] = useState<MentorMessage[]>([
    {
      role: 'mentor',
      text: `Halo! Saya Socratic AI Mentor untuk ${lab.code} (${lab.title}). Jalankan "RUN & TEST" atau tanyakan error yang muncul — saya akan membimbingmu menemukan solusinya sendiri.`,
    },
  ]);

  const [proxyModel, setProxyModel] = useState('gpt-4o-mini (1 CR)');
  const [proxyPrompt, setProxyPrompt] = useState(
    lab.proxyDefaultPrompt ??
      'Jelaskan perbedaan Precision@K dan Faithfulness dalam evaluasi RAG dalam 2 kalimat.'
  );
  const [proxyOutput, setProxyOutput] = useState<{
    response: string;
    cacheHit: boolean;
    latencyMs: number;
    creditsUsed: number;
    tokensUsed: number;
  } | null>(null);
  const [seenProxyPrompts, setSeenProxyPrompts] = useState<string[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCode(userState.labCodeDrafts[lab.id] ?? lab.starterCode);
    setEvaluation(null);
    setHintStep(0);
    setTerminalTab('tests');
    setProxyPrompt(
      lab.proxyDefaultPrompt ??
        'Jelaskan perbedaan Precision@K dan Faithfulness dalam evaluasi RAG dalam 2 kalimat.'
    );
    setProxyOutput(null);
    setMentorMessages([
      {
        role: 'mentor',
        text: `Selamat datang di ${lab.code}: ${lab.title}. Baca konsep singkat di panel kiri, edit kode Python di tengah, lalu klik RUN & TEST. Saya aktif dalam Mode Sokratik.`,
      },
    ]);
  }, [lab.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mentorMessages]);

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    onSaveDraft(lab.id, nextCode);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = code.substring(0, start) + '    ' + code.substring(end);
      handleCodeChange(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRunTests();
    }
  };

  const handleRunTests = () => {
    const result = evaluateLabCode(lab, code);
    setEvaluation(result);
    setTerminalTab('tests');

    if (result.passedAll) {
      onMarkLabComplete(lab.id);
      setMentorMessages((prev) => [
        ...prev,
        {
          role: 'mentor',
          text: `🎉 SEMUA UNIT TEST LULUS! Skor kualitas kode: ${result.codeReview.score}/100. ${result.codeReview.cleanCodeNote} Progresmu otomatis tersimpan ke Skill Tree!`,
        },
      ]);
    } else {
      const failed = result.tests.find((t) => !t.passed);
      if (failed) {
        setMentorMessages((prev) => [
          ...prev,
          {
            role: 'mentor',
            text: `[AUTO-DETECTED ERROR] Test "${failed.name}" gagal. Sebelum melihat hint, perhatikan pesan: "${failed.detail}". Menurutmu baris mana yang perlu diperbaiki?`,
          },
        ]);
      }
    }
  };

  const handleReset = () => {
    handleCodeChange(lab.starterCode);
    setEvaluation(null);
  };

  const handleLoadReference = () => {
    handleCodeChange(lab.solutionHintCode);
    setMentorMessages((prev) => [
      ...prev,
      {
        role: 'mentor',
        text: '[REFERENCE LOADED] Coba pelajari setiap baris solusi referensi ini lalu klik RUN & TEST. Pastikan kamu memahami alasan setiap guard sebelum lanjut ke Capstone!',
      },
    ]);
  };

  const handleRequestHint = (level: 1 | 2 | 3) => {
    setHintStep(level);
    const hintText =
      level === 1
        ? lab.socraticHints.level1
        : level === 2
        ? lab.socraticHints.level2
        : lab.socraticHints.level3;
    setMentorMessages((prev) => [
      ...prev,
      { role: 'user', text: `Minta Petunjuk Sokratik Level ${level}` },
      { role: 'mentor', text: `[HINT LEVEL ${level}/3] ${hintText}` },
    ]);
  };

  const handleSendMentorMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = mentorInput.trim();
    if (!trimmed) return;
    const reply = generateSocraticReply(lab, trimmed, evaluation, hintStep);
    setMentorMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'mentor', text: reply },
    ]);
    setMentorInput('');
  };

  const handleInvokeProxy = () => {
    if (userState.llmCreditsRemaining <= 0) return;
    const res = runManagedLlmProxy(proxyPrompt, proxyModel, seenProxyPrompts);
    setProxyOutput(res);
    if (!res.cacheHit && res.creditsUsed > 0) {
      onSpendCredits(res.creditsUsed);
      setSeenProxyPrompts((prev) => [...prev, proxyPrompt.trim().toLowerCase()]);
    }
  };

  const lineCount = code.split('\n').length;

  return (
    <div className="w-full">
      {/* Top Lab Switcher & Sandbox Telemetry Bar */}
      <div className="bg-[#F4F4F4] border-b-[3px] border-black p-3 sm:p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {SANDBOX_LABS.map((item) => {
            const active = item.id === lab.id;
            const done = userState.completedLabs.includes(item.id);
            return (
              <button
                key={item.id}
                onClick={() => onSelectLab(item.id)}
                className={`px-3 py-1.5 border-2 border-black font-mono-tech text-xs font-bold shrink-0 cursor-pointer flex items-center gap-1.5 transition-all ${
                  active
                    ? 'bg-black text-[#B8F338]'
                    : done
                    ? 'bg-[#B8F338] text-black nb-shadow-sm'
                    : 'bg-white text-black nb-shadow-sm hover:bg-[#FF7EB6]'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>
                  {item.code}: {item.title.split(' ').slice(0, 2).join(' ')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] font-bold">
          <span className="bg-white border-2 border-black px-2 py-1 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5" /> MICROVM: ISOLATED
          </span>
          <span className="bg-white border-2 border-black px-2 py-1 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> TIMEOUT: 30S
          </span>
          <span className="bg-[#7B4BFF] text-white border-2 border-black px-2 py-1 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-[#B8F338] text-[#B8F338]" />
            PROXY: {userState.llmCreditsRemaining}/{userState.llmCreditsTotal} CR
          </span>
        </div>
      </div>

      {/* 3-Pane Neo-Brutalist IDE Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr_340px] min-h-[700px]">
        {/* PANE 1 (LEFT): Concept Summary (5-7 min) & Requirements */}
        <aside className="bg-white border-b-[3px] xl:border-b-0 xl:border-r-[3px] border-black p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="bg-[#7B4BFF] text-white font-mono-tech text-[11px] font-bold px-2 py-0.5">
                {lab.code} · STAGE 0{lab.stage}
              </span>
              <span className="bg-[#B8F338] border border-black font-mono-tech text-[10px] font-bold px-2 py-0.5">
                {lab.readMinutes} MIN READ
              </span>
            </div>

            <h1 className="font-display text-xl text-black leading-tight">{lab.title}</h1>

            <div className="flex flex-wrap gap-1.5">
              {lab.tags.map((t) => (
                <span key={t} className="nb-tag text-[10px]">
                  {t}
                </span>
              ))}
            </div>

            <div className="p-3.5 bg-[#F4F4F4] border-2 border-black space-y-2">
              <div className="font-mono-tech text-[11px] font-bold uppercase text-[#7B4BFF]">
                RINGKASAN KONSEP INTI
              </div>
              <p className="font-mono-tech text-xs text-black leading-relaxed">
                {lab.conceptSummary}
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-mono-tech text-[11px] font-bold uppercase">KEY TAKEAWAYS:</div>
              <ul className="space-y-1.5 pl-4 m-0 font-mono-tech text-xs text-[#4A4A4A]">
                {lab.keyTakeaways.map((pt) => (
                  <li key={pt} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 bg-[#FF7EB6] border-2 border-black nb-shadow-sm space-y-1.5">
              <div className="font-mono-tech text-[11px] font-bold uppercase text-black">
                TUGAS LATIHAN (HANDS-ON):
              </div>
              <p className="font-mono-tech text-xs text-black leading-relaxed">{lab.taskPrompt}</p>
            </div>
          </div>

          <div className="pt-3 border-t-2 border-black text-[11px] font-mono-tech text-[#4A4A4A]">
            <span className="font-bold text-black">PRE-INSTALLED:</span> numpy, torch, transformers,
            langchain, fastapi, pgvector
          </div>
        </aside>

        {/* PANE 2 (CENTER): Code Editor + Terminal / Managed LLM Proxy */}
        <section className="flex flex-col border-b-[3px] xl:border-b-0 xl:border-r-[3px] border-black bg-[#111111]">
          <div className="bg-white border-b-[3px] border-black px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-code text-xs font-bold">
              <Terminal className="w-4 h-4" />
              <span>main.py</span>
              <span className="text-[10px] bg-[#F4F4F4] border border-black px-1.5 py-0.5 text-[#4A4A4A]">
                Ctrl+Enter to Run
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleReset}
                className="nb-btn nb-btn-secondary px-3 py-1.5 text-[11px]"
                title="Reset starter code"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>RESET</span>
              </button>
              <button
                onClick={handleLoadReference}
                className="nb-btn nb-btn-pink px-3 py-1.5 text-[11px]"
                title="Muat solusi referensi untuk dipelajari"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>SOLUSI REF</span>
              </button>
              <button
                onClick={handleRunTests}
                className="nb-btn nb-btn-primary px-4 py-1.5 text-xs"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                <span>RUN &amp; TEST</span>
              </button>
            </div>
          </div>

          <div className="flex flex-1 min-h-[300px] bg-[#141414] text-white font-code text-xs sm:text-[13px]">
            <div
              aria-hidden="true"
              className="select-none py-4 px-3 bg-[#1D1D1D] text-[#7A7A7A] border-r border-[#333] text-right leading-6 min-w-[44px]"
            >
              {Array.from({ length: Math.max(14, lineCount) }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              aria-label="Python Code Editor"
              className="flex-1 w-full bg-[#141414] text-[#F4F4F4] p-4 leading-6 outline-none resize-none font-code"
            />
          </div>

          {/* Terminal & Managed LLM Proxy Dock */}
          <div className="bg-white border-t-[3px] border-black flex flex-col min-h-[260px]">
            <div className="flex items-stretch border-b-2 border-black bg-[#F4F4F4]">
              <button
                onClick={() => setTerminalTab('tests')}
                className={`px-4 py-2.5 font-mono-tech text-xs font-bold border-r-2 border-black cursor-pointer flex items-center gap-1.5 ${
                  terminalTab === 'tests' ? 'bg-[#B8F338] text-black' : 'bg-[#F4F4F4] text-black'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>UNIT TESTS &amp; OUTPUT</span>
                {evaluation && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] border border-black ${
                      evaluation.passedAll ? 'bg-black text-[#B8F338]' : 'bg-[#FF7EB6] text-black'
                    }`}
                  >
                    {evaluation.tests.filter((t) => t.passed).length}/{evaluation.tests.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setTerminalTab('proxy')}
                className={`px-4 py-2.5 font-mono-tech text-xs font-bold border-r-2 border-black cursor-pointer flex items-center gap-1.5 ${
                  terminalTab === 'proxy' ? 'bg-[#7B4BFF] text-white' : 'bg-[#F4F4F4] text-black'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>MANAGED LLM PROXY</span>
              </button>
            </div>

            {terminalTab === 'tests' ? (
              <div className="p-4 space-y-3 overflow-y-auto max-h-[280px]">
                {!evaluation ? (
                  <div className="p-4 bg-[#F4F4F4] border-2 border-black font-mono-tech text-xs text-[#4A4A4A]">
                    Klik <strong className="text-black">RUN &amp; TEST</strong> (atau tekan{' '}
                    <code className="bg-white px-1 border border-black">Ctrl+Enter</code>) untuk
                    menjalankan test suite deterministik &amp; review kualitas kode otomatis.
                  </div>
                ) : (
                  <>
                    <div className="bg-black text-[#B8F338] p-3 font-code text-[11px] space-y-1">
                      {evaluation.stdout.map((line, i) => (
                        <div key={i}>{line}</div>
                      ))}
                      {evaluation.errorTraceback && (
                        <pre className="text-[#FF7EB6] whitespace-pre-wrap mt-2 pt-2 border-t border-white/20 m-0">
                          {evaluation.errorTraceback}
                        </pre>
                      )}
                    </div>

                    <div className="space-y-2">
                      {evaluation.tests.map((t) => (
                        <div
                          key={t.name}
                          className={`p-2.5 border-2 border-black flex items-start justify-between gap-3 font-mono-tech text-xs ${
                            t.passed ? 'bg-[#B8F338]/35' : 'bg-[#FF7EB6]/35'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {t.passed ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 text-black mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0 text-black mt-0.5" />
                            )}
                            <div>
                              <div className="font-bold text-black">{t.name}</div>
                              <div className="text-[11px] text-[#4A4A4A]">{t.detail}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-white border border-black px-1.5 py-0.5 shrink-0">
                            {t.latencyMs}ms
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 bg-[#F4F4F4] border-2 border-black font-mono-tech text-[11px] grid grid-cols-1 md:grid-cols-3 gap-2">
                      <div>
                        <span className="font-bold text-[#7B4BFF]">CLEAN CODE:</span>{' '}
                        {evaluation.codeReview.cleanCodeNote}
                      </div>
                      <div>
                        <span className="font-bold text-[#7B4BFF]">EFFICIENCY:</span>{' '}
                        {evaluation.codeReview.efficiencyNote}
                      </div>
                      <div>
                        <span className="font-bold text-[#7B4BFF]">EDGE CASES:</span>{' '}
                        {evaluation.codeReview.edgeCaseNote}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="p-4 space-y-3 overflow-y-auto max-h-[280px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono-tech text-[11px] font-bold text-[#4A4A4A]">
                    Uji prompt &amp; guardrail langsung tanpa API key eksternal (Semantic Cache aktif).
                  </div>
                  <select
                    value={proxyModel}
                    onChange={(e) => setProxyModel(e.target.value)}
                    className="border-2 border-black bg-white px-2 py-1 font-mono-tech text-xs font-bold"
                  >
                    <option>gpt-4o-mini (1 CR)</option>
                    <option>claude-3.5-haiku (1 CR)</option>
                    <option>llama-3.3-70b (2 CR)</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={proxyPrompt}
                    onChange={(e) => setProxyPrompt(e.target.value)}
                    className="flex-1 border-2 border-black px-3 py-2 font-mono-tech text-xs bg-[#F4F4F4] focus:bg-white outline-none"
                    placeholder="Ketik prompt uji RAG / Agent / Prompt Injection..."
                  />
                  <button
                    onClick={handleInvokeProxy}
                    className="nb-btn nb-btn-purple px-4 py-2 text-xs shrink-0"
                  >
                    <span>CALL PROXY</span>
                  </button>
                </div>

                {proxyOutput && (
                  <div className="border-2 border-black bg-black text-white p-3 font-code text-xs space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[10px]">
                      <span
                        className={`px-1.5 py-0.5 font-bold ${
                          proxyOutput.cacheHit
                            ? 'bg-[#B8F338] text-black'
                            : 'bg-[#7B4BFF] text-white'
                        }`}
                      >
                        {proxyOutput.cacheHit ? 'SEMANTIC CACHE HIT (0 CR)' : `LIVE CALL (-${proxyOutput.creditsUsed} CR)`}
                      </span>
                      <span className="text-[#B8F338]">LATENCY: {proxyOutput.latencyMs}ms</span>
                      <span className="text-white/70">TOKENS: {proxyOutput.tokensUsed}</span>
                    </div>
                    <pre className="whitespace-pre-wrap m-0 text-[#F4F4F4] leading-relaxed">
                      {proxyOutput.response}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* PANE 3 (RIGHT): Socratic AI Mentor & Code Reviewer */}
        <aside className="bg-[#F4F4F4] flex flex-col justify-between">
          <div className="bg-[#7B4BFF] text-white px-4 py-3 border-b-[3px] border-black flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4" />
              <span className="font-display text-sm">SOCRATIC AI MENTOR</span>
            </div>
            <span className="bg-[#B8F338] text-black border border-black px-1.5 py-0.5 font-mono-tech text-[10px] font-bold">
              NO SPOILERS
            </span>
          </div>

          <div className="p-3 bg-white border-b-2 border-black space-y-2">
            <div className="font-mono-tech text-[10px] font-bold text-[#4A4A4A] flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-[#7B4BFF]" /> PETUNJUK BERTAHAP (SOCRATIC):
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => handleRequestHint(lvl)}
                  className={`py-1.5 border-2 border-black font-mono-tech text-[11px] font-bold cursor-pointer ${
                    hintStep >= lvl ? 'bg-[#B8F338] text-black' : 'bg-[#F4F4F4] hover:bg-[#FF7EB6]'
                  }`}
                >
                  HINT 0{lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 p-3.5 space-y-3 overflow-y-auto max-h-[450px]">
            {mentorMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 border-2 border-black font-mono-tech text-xs leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
                  msg.role === 'mentor'
                    ? 'bg-white text-black nb-shadow-sm'
                    : 'bg-[#B8F338] text-black ml-6'
                }`}
              >
                <div className="text-[10px] font-bold uppercase mb-1 text-[#7B4BFF]">
                  {msg.role === 'mentor' ? 'AI MENTOR // CONTEXT-AWARE' : 'YOU'}
                </div>
                {msg.text}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={handleSendMentorMessage}
            className="p-3 bg-white border-t-[3px] border-black space-y-2"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-mono-tech text-[#4A4A4A]">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Coba tanya: &ldquo;kenapa test gagal?&rdquo; atau &ldquo;kasih jawaban&rdquo;</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={mentorInput}
                onChange={(e) => setMentorInput(e.target.value)}
                placeholder="Tanya AI Mentor..."
                className="flex-1 border-2 border-black px-2.5 py-2 font-mono-tech text-xs bg-[#F4F4F4] focus:bg-white outline-none"
              />
              <button
                type="submit"
                className="nb-icon-btn bg-[#B8F338] shrink-0"
                aria-label="Kirim pertanyaan ke AI Mentor"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
};
