import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  GitBranch,
  MessageSquare,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { CAPSTONE_PROJECTS, INTERVIEW_SCENARIOS } from '../data/platformData';
import { CapstoneSubmission, UserState } from '../types/platform';
import { gradeCapstoneSubmission } from '../utils/sandboxEvaluator';

interface CapstoneViewProps {
  userState: UserState;
  activeCapstoneId: string;
  onSelectCapstone: (id: string) => void;
  onSaveSubmission: (submission: CapstoneSubmission) => void;
  onOpenPortfolio: () => void;
}

export const CapstoneView: React.FC<CapstoneViewProps> = ({
  userState,
  activeCapstoneId,
  onSelectCapstone,
  onSaveSubmission,
  onOpenPortfolio,
}) => {
  const [mode, setMode] = useState<'grader' | 'interview'>('grader');
  const project =
    CAPSTONE_PROJECTS.find((c) => c.id === activeCapstoneId) ?? CAPSTONE_PROJECTS[0];
  const existing = userState.capstoneSubmissions[project.id];

  const [sourceType, setSourceType] = useState<'sandbox' | 'github'>(
    existing?.sourceType ?? 'github'
  );
  const [repoOrRef, setRepoOrRef] = useState(
    existing?.repoOrRef ?? project.sampleRepoUrl
  );
  const [defenseAnswer, setDefenseAnswer] = useState(existing?.defenseAnswer ?? '');
  const [latestResult, setLatestResult] = useState<CapstoneSubmission | null>(
    existing ?? null
  );

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [interviewDraft, setInterviewDraft] = useState('');
  const [interviewChecked, setInterviewChecked] = useState(false);

  const handleSelectProject = (id: string) => {
    onSelectCapstone(id);
    const nextProj = CAPSTONE_PROJECTS.find((c) => c.id === id) ?? CAPSTONE_PROJECTS[0];
    const sub = userState.capstoneSubmissions[id];
    setSourceType(sub?.sourceType ?? 'github');
    setRepoOrRef(sub?.repoOrRef ?? nextProj.sampleRepoUrl);
    setDefenseAnswer(sub?.defenseAnswer ?? '');
    setLatestResult(sub ?? null);
  };

  const handleGrade = (e: React.FormEvent) => {
    e.preventDefault();
    const res = gradeCapstoneSubmission(
      project,
      sourceType,
      repoOrRef,
      defenseAnswer,
      userState.completedLabs.length
    );
    setLatestResult(res);
    onSaveSubmission(res);
  };

  const activeScenario = INTERVIEW_SCENARIOS[scenarioIdx];
  const matchedDimensions = activeScenario.keyDimensions.filter((d) =>
    interviewDraft.toLowerCase().includes(d.keyword)
  );

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-[7fr_3fr] border-b-[3px] border-black">
        <div className="nb-grid-white p-6 sm:p-8 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black space-y-2">
          <span className="nb-status-badge">HYBRID AUTO-GRADER // UNIT TESTS + LLM-AS-A-JUDGE</span>
          <h1 className="font-display text-3xl sm:text-4xl text-black">
            CAPSTONE PROJECTS &amp; SYSTEM DESIGN
          </h1>
          <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] max-w-2xl">
            Setiap tahap ditutup dengan proyek produksi nyata. Kirim dari Sandbox atau repositori GitHub, jawab pertanyaan pertahanan arsitektur (anti copy-paste), dan terbitkan langsung ke Portofolio Publik.
          </p>
        </div>
        <div className="bg-[#FF7EB6] p-6 flex flex-col justify-center gap-3">
          <span className="font-mono-tech text-[11px] font-bold uppercase">PILIH WORKSPACE:</span>
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => setMode('grader')}
              className={`nb-btn py-2.5 text-xs ${
                mode === 'grader' ? 'bg-black text-[#B8F338]' : 'bg-white text-black'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>CAPSTONE AUTO-GRADER</span>
            </button>
            <button
              onClick={() => setMode('interview')}
              className={`nb-btn py-2.5 text-xs ${
                mode === 'interview' ? 'bg-black text-[#B8F338]' : 'bg-white text-black'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>AI SYSTEM DESIGN SIMULATOR</span>
            </button>
          </div>
        </div>
      </div>

      {mode === 'grader' ? (
        <>
          <div className="bg-[#F4F4F4] border-b-[3px] border-black p-4 flex flex-wrap gap-3">
            {CAPSTONE_PROJECTS.map((cap) => {
              const active = cap.id === project.id;
              const verified = userState.capstoneSubmissions[cap.id]?.verified;
              return (
                <button
                  key={cap.id}
                  onClick={() => handleSelectProject(cap.id)}
                  className={`px-4 py-2.5 border-2 border-black font-mono-tech text-xs font-bold cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-black text-[#B8F338]'
                      : verified
                      ? 'bg-[#B8F338] text-black nb-shadow-sm'
                      : 'bg-white text-black nb-shadow-sm hover:bg-[#FF7EB6]'
                  }`}
                >
                  {verified && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>
                    {cap.code}: {cap.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[11fr_9fr]">
            <div className="bg-white p-6 sm:p-8 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black space-y-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-[#7B4BFF] text-white font-mono-tech text-[11px] font-bold px-2.5 py-0.5">
                    {project.code} // STAGE 0{project.stage}
                  </span>
                  {project.tags.map((t) => (
                    <span key={t} className="nb-tag text-[11px]">
                      {t}
                    </span>
                  ))}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl text-black">{project.title}</h2>
                <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                  {project.description}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {project.targetMetrics.map((m) => (
                  <div key={m.label} className="p-3 bg-[#B8F338] border-2 border-black nb-shadow-sm">
                    <div className="font-mono-tech text-[10px] font-bold text-black/80">
                      {m.label}
                    </div>
                    <div className="font-display text-lg text-black mt-0.5">{m.target}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <h3 className="font-mono-tech text-xs font-bold uppercase">
                  ARSITEKTUR SISTEM REFERENSI
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.architectureBlocks.map((b, i) => (
                    <div key={b.layer} className="p-3.5 bg-[#F4F4F4] border-2 border-black">
                      <span className="font-mono-tech text-[10px] font-bold text-[#7B4BFF]">
                        0{i + 1} // {b.layer}
                      </span>
                      <div className="font-display text-sm text-black mt-0.5">{b.component}</div>
                      <div className="font-mono-tech text-xs text-[#4A4A4A] mt-0.5">{b.detail}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-mono-tech text-xs font-bold uppercase">
                  KRITERIA PENILAIAN AUTO-GRADER
                </h3>
                <ul className="space-y-2 m-0 p-0 list-none">
                  {project.requirements.map((req) => (
                    <li
                      key={req}
                      className="p-2.5 bg-white border-2 border-black font-mono-tech text-xs flex items-start gap-2.5"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#7B4BFF] shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-[#F4F4F4] p-6 sm:p-8 space-y-6">
              <form onSubmit={handleGrade} className="nb-card p-5 bg-white space-y-4">
                <div className="flex items-center justify-between border-b-2 border-black pb-3">
                  <h3 className="font-display text-lg text-black">KIRIM &amp; EVALUASI PROYEK</h3>
                  <span className="bg-[#FF7EB6] border border-black px-2 py-0.5 font-mono-tech text-[10px] font-bold">
                    HYBRID GRADER
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSourceType('github');
                      setRepoOrRef(project.sampleRepoUrl);
                    }}
                    className={`py-2 border-2 border-black font-mono-tech text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
                      sourceType === 'github' ? 'bg-black text-[#B8F338]' : 'bg-white text-black'
                    }`}
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>GITHUB REPO</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSourceType('sandbox');
                      setRepoOrRef(`sandbox://${project.id}-submission`);
                    }}
                    className={`py-2 border-2 border-black font-mono-tech text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
                      sourceType === 'sandbox' ? 'bg-black text-[#B8F338]' : 'bg-white text-black'
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>SANDBOX WORKSPACE</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono-tech text-[11px] font-bold uppercase">
                    {sourceType === 'github' ? 'URL REPOSITORI GITHUB' : 'REFERENSI SANDBOX'}
                  </label>
                  <input
                    type="text"
                    value={repoOrRef}
                    onChange={(e) => setRepoOrRef(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 border-2 border-black font-code text-xs bg-[#F4F4F4] focus:bg-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono-tech text-[11px] font-bold uppercase text-[#7B4BFF]">
                    PERTAHANAN ARSITEKTUR (ANTI COPY-PASTE CHECK):
                  </label>
                  <p className="font-mono-tech text-xs text-black bg-[#F4F4F4] border-2 border-black p-2.5">
                    {project.defenseQuestion}
                  </p>
                  <textarea
                    value={defenseAnswer}
                    onChange={(e) => setDefenseAnswer(e.target.value)}
                    rows={4}
                    required
                    placeholder="Jelaskan keputusan desain, trade-off latensi/akurasi, dan mitigasi risiko yang Anda terapkan (min. ~18 kata)..."
                    className="w-full px-3 py-2.5 border-2 border-black font-mono-tech text-xs bg-white outline-none"
                  />
                </div>

                <button type="submit" className="nb-btn nb-btn-primary w-full py-3 text-xs sm:text-sm">
                  <span>JALANKAN HYBRID AUTO-GRADER</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {latestResult && (
                <div
                  className={`nb-card p-5 space-y-4 ${
                    latestResult.verified ? 'bg-[#B8F338]' : 'bg-[#FF7EB6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-lg text-black">
                      {latestResult.verified ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <XCircle className="w-5 h-5" />
                      )}
                      {latestResult.verified ? 'CAPSTONE VERIFIED!' : 'PERLU PERBAIKAN'}
                    </span>
                    <span className="bg-black text-white font-mono-tech text-[11px] font-bold px-2 py-0.5">
                      {latestResult.submittedAt}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-white border-2 border-black p-2.5 text-center">
                      <div className="font-mono-tech text-[10px] font-bold text-[#4A4A4A]">
                        UNIT TESTS
                      </div>
                      <div className="font-display text-xl text-black">
                        {latestResult.unitScore}
                      </div>
                    </div>
                    <div className="bg-white border-2 border-black p-2.5 text-center">
                      <div className="font-mono-tech text-[10px] font-bold text-[#4A4A4A]">
                        LLM JUDGE
                      </div>
                      <div className="font-display text-xl text-black">
                        {latestResult.judgeScore}
                      </div>
                    </div>
                    <div className="bg-white border-2 border-black p-2.5 text-center">
                      <div className="font-mono-tech text-[10px] font-bold text-[#4A4A4A]">
                        P95 LATENCY
                      </div>
                      <div className="font-display text-xl text-black">
                        {latestResult.latencyMs}ms
                      </div>
                    </div>
                  </div>

                  <p className="font-mono-tech text-xs text-black bg-white border-2 border-black p-3 leading-relaxed">
                    {latestResult.feedback}
                  </p>

                  {latestResult.verified && (
                    <button
                      onClick={onOpenPortfolio}
                      className="nb-btn nb-btn-secondary w-full py-2.5 text-xs"
                    >
                      <span>LIHAT DI PORTOFOLIO PUBLIK</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="p-6 sm:p-8 bg-[#F4F4F4] space-y-6">
          <div className="flex flex-wrap gap-2.5">
            {INTERVIEW_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                onClick={() => {
                  setScenarioIdx(idx);
                  setInterviewDraft('');
                  setInterviewChecked(false);
                }}
                className={`px-4 py-2.5 border-2 border-black font-mono-tech text-xs font-bold cursor-pointer ${
                  idx === scenarioIdx
                    ? 'bg-black text-[#B8F338]'
                    : 'bg-white text-black nb-shadow-sm'
                }`}
              >
                SCENARIO 0{idx + 1}: {sc.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="nb-card p-6 bg-white space-y-4">
              <span className="nb-status-badge">MOCK AI SYSTEM DESIGN INTERVIEW</span>
              <h2 className="font-display text-2xl text-black">{activeScenario.title}</h2>
              <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                {activeScenario.prompt}
              </p>
              <div className="flex flex-wrap gap-2">
                {activeScenario.constraints.map((c) => (
                  <span key={c} className="nb-tag bg-[#B8F338]">
                    {c}
                  </span>
                ))}
              </div>
              <textarea
                value={interviewDraft}
                onChange={(e) => setInterviewDraft(e.target.value)}
                rows={7}
                placeholder="Tulis rancangan arsitektur Anda di sini (sebutkan strategi retrieval/RBAC, caching, guardrails, human-in-the-loop, atau observability)..."
                className="w-full p-3 border-2 border-black font-mono-tech text-xs bg-[#F4F4F4] focus:bg-white outline-none"
              />
              <button
                onClick={() => setInterviewChecked(true)}
                disabled={interviewDraft.trim().length < 10}
                className="nb-btn nb-btn-primary px-5 py-3 text-xs"
              >
                <span>EVALUASI RUBRIK SYSTEM DESIGN</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="nb-card p-6 bg-white space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <h3 className="font-display text-lg">RUBRIK PENILAIAN INTERVIEWER</h3>
                {interviewChecked && (
                  <span className="bg-[#B8F338] border-2 border-black px-2.5 py-0.5 font-mono-tech text-xs font-bold">
                    {matchedDimensions.length}/{activeScenario.keyDimensions.length} DIMENSI
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {activeScenario.keyDimensions.map((dim) => {
                  const hit =
                    interviewChecked &&
                    interviewDraft.toLowerCase().includes(dim.keyword);
                  return (
                    <div
                      key={dim.keyword}
                      className={`p-3.5 border-2 border-black font-mono-tech text-xs ${
                        !interviewChecked
                          ? 'bg-[#F4F4F4]'
                          : hit
                          ? 'bg-[#B8F338]'
                          : 'bg-[#FF7EB6]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>{dim.label}</span>
                        <span>
                          {!interviewChecked ? 'LOCKED' : hit ? 'COVERED ✓' : 'MISSED'}
                        </span>
                      </div>
                      {interviewChecked && (
                        <p className="mt-1.5 text-[11px] text-black leading-relaxed">{dim.tip}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
