import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { CAPSTONE_PROJECTS, SANDBOX_LABS } from '../data/platformData';
import { UserState } from '../types/platform';

interface PortfolioViewProps {
  userState: UserState;
  onUpdateProfile: (profile: UserState['profile']) => void;
  onOpenCapstone: (capstoneId: string) => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  userState,
  onUpdateProfile,
  onOpenCapstone,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(userState.profile);
  const [copied, setCopied] = useState(false);

  const verifiedList = CAPSTONE_PROJECTS.map((proj) => ({
    project: proj,
    submission: userState.capstoneSubmissions[proj.id],
  })).filter((entry) => entry.submission?.verified);

  const publicUrl = `https://aiengineerhub.dev/u/${userState.profile.handle}`;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
    setEditing(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(publicUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportMarkdown = () => {
    const md = [
      `# ${userState.profile.name} — ${userState.profile.role}`,
      `Verified AI Portfolio: ${publicUrl}`,
      '',
      userState.profile.bio,
      '',
      '## Verified AI Capstone Projects',
      ...verifiedList.map(
        ({ project, submission }) =>
          `- **${project.title}** (Unit: ${submission!.unitScore}/100, LLM-Judge: ${submission!.judgeScore}/100, p95: ${submission!.latencyMs}ms)\n  - Stack: ${project.tags.join(', ')}\n  - Source: ${submission!.repoOrRef}`
      ),
      '',
      `## Completed Hands-On Labs (${userState.completedLabs.length}/${SANDBOX_LABS.length})`,
      ...userState.completedLabs.map((id) => {
        const l = SANDBOX_LABS.find((x) => x.id === id);
        return `- ${l ? `${l.code}: ${l.title}` : id}`;
      }),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${userState.profile.handle}-ai-portfolio.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full">
      {/* Public Portfolio Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-b-[3px] border-black">
        <div className="nb-grid-white p-6 sm:p-10 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="nb-status-badge">PUBLIC VERIFIED PROFILE // {publicUrl}</span>
            <button
              onClick={() => {
                setDraft(userState.profile);
                setEditing((v) => !v);
              }}
              className="nb-btn nb-btn-secondary px-3 py-1.5 text-[11px]"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editing ? 'BATAL' : 'EDIT PROFIL'}</span>
            </button>
          </div>

          {!editing ? (
            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-5xl text-black leading-none">
                {userState.profile.name}
              </h1>
              <div className="inline-block bg-[#B8F338] border-2 border-black px-3 py-1 font-mono-tech text-xs font-bold">
                {userState.profile.role}
              </div>
              <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] leading-relaxed max-w-xl">
                {userState.profile.bio}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-3 bg-white border-2 border-black p-4">
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value.toUpperCase() })}
                className="w-full border-2 border-black px-3 py-2 font-mono-tech text-xs font-bold"
                placeholder="Nama Lengkap"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={draft.handle}
                  onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
                  className="border-2 border-black px-3 py-2 font-mono-tech text-xs"
                  placeholder="Handle URL"
                />
                <input
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value.toUpperCase() })}
                  className="border-2 border-black px-3 py-2 font-mono-tech text-xs"
                  placeholder="Role Title"
                />
              </div>
              <textarea
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                rows={3}
                className="w-full border-2 border-black px-3 py-2 font-mono-tech text-xs"
              />
              <button type="submit" className="nb-btn nb-btn-primary px-4 py-2 text-xs">
                SIMPAN PROFIL
              </button>
            </form>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={handleCopyLink} className="nb-btn nb-btn-primary px-4 py-2.5 text-xs">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'LINK DISALIN!' : 'COPY PUBLIC URL'}</span>
            </button>
            <button
              onClick={handleExportMarkdown}
              className="nb-btn nb-btn-secondary px-4 py-2.5 text-xs"
            >
              <Download className="w-4 h-4" />
              <span>EXPORT CV MARKDOWN</span>
            </button>
          </div>
        </div>

        <div className="bg-[#FF7EB6] p-6 sm:p-10 flex items-center justify-center">
          <div className="relative w-full max-w-[420px]">
            <div className="absolute inset-0 bg-[#B8F338] border-[3px] border-black translate-x-3 -translate-y-3" />
            <div className="relative bg-white border-[3px] border-black p-6 nb-shadow-lg space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <span className="font-display text-lg">VERIFIED TELEMETRY</span>
                <ShieldCheck className="w-6 h-6 text-[#7B4BFF]" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F4F4F4] border-2 border-black p-3">
                  <div className="font-mono-tech text-[10px] font-bold text-[#4A4A4A]">
                    VERIFIED CAPSTONES
                  </div>
                  <div className="font-display text-3xl text-black mt-1">
                    {verifiedList.length}/{CAPSTONE_PROJECTS.length}
                  </div>
                </div>
                <div className="bg-[#F4F4F4] border-2 border-black p-3">
                  <div className="font-mono-tech text-[10px] font-bold text-[#4A4A4A]">
                    HANDS-ON LABS
                  </div>
                  <div className="font-display text-3xl text-black mt-1">
                    {userState.completedLabs.length}/{SANDBOX_LABS.length}
                  </div>
                </div>
              </div>

              <div className="bg-[#7B4BFF] text-white border-2 border-black p-3.5 font-code text-[11px]">
                <div className="text-[#B8F338] font-bold">&gt; verified_certificate.json</div>
                <pre className="m-0 mt-1 overflow-x-auto">
{`{
  "engineer": "${userState.profile.handle}",
  "verified_projects": ${verifiedList.length},
  "grader": "UnitTests + LLM-as-a-Judge"
}`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Capstones & Badges Grid (70% | 30%) */}
      <section className="grid grid-cols-1 lg:grid-cols-[7fr_3fr]">
        <div className="bg-white p-6 sm:p-8 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-display text-2xl text-black">
              VERIFIED CAPSTONE PROJECTS ({verifiedList.length})
            </h2>
            <span className="nb-tag bg-[#B8F338]">AUTO-GRADER SIGNED</span>
          </div>

          {verifiedList.length === 0 ? (
            <div className="nb-card p-6 bg-[#F4F4F4] text-center space-y-3">
              <p className="font-mono-tech text-xs text-[#4A4A4A]">
                Belum ada proyek Capstone yang lulus Auto-Grader. Selesaikan satu proyek untuk mempublikasikannya di sini!
              </p>
              <button
                onClick={() => onOpenCapstone(CAPSTONE_PROJECTS[0].id)}
                className="nb-btn nb-btn-primary px-4 py-2 text-xs"
              >
                <span>BUKA CAPSTONE GRADER</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {verifiedList.map(({ project, submission }) => (
                <article key={project.id} className="nb-card p-5 bg-white space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="bg-black text-[#B8F338] font-mono-tech text-[10px] font-bold px-2 py-0.5">
                        {project.code} · STAGE 0{project.stage} · VERIFIED {submission!.submittedAt}
                      </span>
                      <h3 className="font-display text-2xl text-black mt-1.5">{project.title}</h3>
                      <p className="font-mono-tech text-xs text-[#4A4A4A] mt-1">
                        {project.tagline}
                      </p>
                    </div>
                    <div className="flex gap-2 font-mono-tech text-xs font-bold">
                      <span className="bg-[#B8F338] border-2 border-black px-2.5 py-1">
                        UNIT {submission!.unitScore}
                      </span>
                      <span className="bg-[#FF7EB6] border-2 border-black px-2.5 py-1">
                        JUDGE {submission!.judgeScore}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-[#F4F4F4] border-2 border-black font-mono-tech text-xs">
                    <span className="font-bold text-[#7B4BFF]">ARCHITECTURE DEFENSE: </span>
                    &ldquo;{submission!.defenseAnswer}&rdquo;
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((t) => (
                        <span key={t} className="nb-tag text-[11px]">
                          {t}
                        </span>
                      ))}
                    </div>
                    <span className="font-code text-[11px] text-[#4A4A4A] inline-flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5" />
                      {submission!.repoOrRef}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#B8F338] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-black" />
            <h2 className="font-display text-xl text-black">EARNED BADGES</h2>
          </div>

          <div className="space-y-3">
            {SANDBOX_LABS.map((lab) => {
              const passed = userState.completedLabs.includes(lab.id);
              return (
                <div
                  key={lab.id}
                  className={`p-3.5 border-2 border-black nb-shadow-sm flex items-center justify-between gap-2 ${
                    passed ? 'bg-white' : 'bg-[#F4F4F4] opacity-75'
                  }`}
                >
                  <div>
                    <div className="font-mono-tech text-[10px] font-bold text-[#7B4BFF]">
                      {lab.code}
                    </div>
                    <div className="font-mono-tech text-xs font-bold text-black">{lab.title}</div>
                  </div>
                  {passed ? (
                    <CheckCircle2 className="w-5 h-5 text-black shrink-0" />
                  ) : (
                    <span className="font-mono-tech text-[10px] font-bold bg-white border border-black px-1.5">
                      TODO
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <button
            onClick={() => onOpenCapstone(CAPSTONE_PROJECTS[1].id)}
            className="nb-btn nb-btn-secondary w-full py-3 text-xs"
          >
            <span>VERIFIKASI CAPSTONE LAIN</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
