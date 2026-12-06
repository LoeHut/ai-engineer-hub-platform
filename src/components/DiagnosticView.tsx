import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { CURRICULUM_STAGES, DIAGNOSTIC_QUESTIONS, PERSONAS } from '../data/platformData';
import { PersonaId, UserState } from '../types/platform';

interface DiagnosticViewProps {
  userState: UserState;
  onSelectPersona: (persona: PersonaId) => void;
  onCompleteDiagnostic: (scores: Record<number, number>, recommendedStage: number) => void;
  onOpenLab: (labId: string) => void;
}

export const DiagnosticView: React.FC<DiagnosticViewProps> = ({
  userState,
  onSelectPersona,
  onCompleteDiagnostic,
  onOpenLab,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(userState.diagnosticCompleted);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === DIAGNOSTIC_QUESTIONS.length;

  const handleSelectOption = (qId: string, idx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  const handleSubmit = () => {
    const stageCorrect: Record<number, { hit: number; total: number }> = {
      1: { hit: 0, total: 0 },
      2: { hit: 0, total: 0 },
      3: { hit: 0, total: 0 },
      4: { hit: 0, total: 0 },
    };

    for (const q of DIAGNOSTIC_QUESTIONS) {
      stageCorrect[q.stage].total += 1;
      if (answers[q.id] === q.correctIndex) {
        stageCorrect[q.stage].hit += 1;
      }
    }

    const scores: Record<number, number> = {};
    for (const s of [1, 2, 3, 4]) {
      const { hit, total } = stageCorrect[s];
      scores[s] = total > 0 ? Math.round((hit / total) * 100) : 0;
    }

    let recommendedStage = 1;
    if (scores[1] >= 100) recommendedStage = 2;
    if (scores[1] >= 100 && scores[2] >= 100) recommendedStage = 3;
    if (scores[1] >= 100 && scores[2] >= 100 && scores[3] >= 100) recommendedStage = 4;

    setSubmitted(true);
    onCompleteDiagnostic(scores, recommendedStage);
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const scores = userState.diagnosticScores;
  const recommendedStage =
    scores[1] >= 100 && scores[2] >= 100 && scores[3] >= 100
      ? 4
      : scores[1] >= 100 && scores[2] >= 100
      ? 3
      : scores[1] >= 100
      ? 2
      : 1;
  const recStageObj =
    CURRICULUM_STAGES.find((s) => s.stage === recommendedStage) ?? CURRICULUM_STAGES[0];

  return (
    <div className="w-full">
      {/* Header Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-[7fr_3fr] border-b-[3px] border-black">
        <div className="nb-grid-white p-6 sm:p-8 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black space-y-3">
          <span className="nb-status-badge">ONBOARDING &amp; ADAPTIVE PLACEMENT // ~10 MIN</span>
          <h1 className="font-display text-3xl sm:text-4xl text-black">
            DIAGNOSTIC ASSESSMENT
          </h1>
          <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] max-w-2xl">
            Jawab 6 pertanyaan teknis lintas Tahap 1–4. Sistem akan menghitung penguasaan per tahap sehingga Anda bisa <strong className="text-black">melewati materi dasar yang sudah dikuasai</strong> dan langsung masuk ke lab AI yang tepat.
          </p>
        </div>

        <div className="bg-[#B8F338] p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono-tech text-[11px] font-bold uppercase">
              PILIH PERSONA &amp; TUJUAN:
            </span>
            <div className="space-y-2">
              {PERSONAS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectPersona(p.id)}
                  className={`w-full text-left px-3 py-2 border-2 border-black font-mono-tech text-xs font-bold cursor-pointer flex items-center justify-between ${
                    userState.persona === p.id
                      ? 'bg-black text-[#B8F338]'
                      : 'bg-white text-black hover:bg-[#F4F4F4]'
                  }`}
                >
                  <span>{p.title}</span>
                  <span>S0{p.recommendedStartStage}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Banner if Submitted */}
      {submitted && (
        <div className="bg-[#7B4BFF] text-white border-b-[3px] border-black p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 bg-[#B8F338] text-black border-2 border-black px-2.5 py-1 font-mono-tech text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PLACEMENT RECOMMENDATION READY</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-white">
                REKOMENDASI TITIK MULAI: {recStageObj.code} — {recStageObj.title}
              </h2>
              <p className="font-mono-tech text-xs sm:text-sm text-white/90">
                Tahap dengan skor ≥ 80% ditandai FAST-TRACKED di Roadmap Anda. Anda tetap bebas mengakses seluruh lab kapan saja.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                onClick={() => onOpenLab(recStageObj.labIds[0])}
                className="nb-btn nb-btn-primary px-5 py-3 text-xs"
              >
                <span>MULAI LAB {recStageObj.code}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleRetake}
                className="nb-btn nb-btn-secondary px-4 py-3 text-xs"
              >
                <RotateCcw className="w-4 h-4" />
                <span>ULANGI TES</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            {CURRICULUM_STAGES.map((st) => {
              const sc = scores[st.stage] ?? 0;
              return (
                <div
                  key={st.stage}
                  className="bg-white text-black border-2 border-black p-3 nb-shadow-sm"
                >
                  <div className="flex items-center justify-between font-mono-tech text-[11px] font-bold">
                    <span>{st.code}</span>
                    <span
                      className={`px-1.5 border border-black ${
                        sc >= 80 ? 'bg-[#B8F338]' : 'bg-[#FF7EB6]'
                      }`}
                    >
                      {sc}%
                    </span>
                  </div>
                  <div className="font-display text-xs mt-1 truncate">{st.title}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Questions Grid */}
      <div className="p-6 sm:p-8 bg-[#F4F4F4] space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3 bg-white border-2 border-black p-4 nb-shadow-sm">
          <div className="font-mono-tech text-xs font-bold">
            PROGRESS KUIS: {answeredCount} / {DIAGNOSTIC_QUESTIONS.length} TERJAWAB
          </div>
          <div className="w-48 h-3.5 bg-[#F4F4F4] border-2 border-black">
            <div
              className="h-full bg-[#B8F338] transition-all"
              style={{ width: `${(answeredCount / DIAGNOSTIC_QUESTIONS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {DIAGNOSTIC_QUESTIONS.map((q, qIndex) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} className="nb-card p-5 sm:p-6 bg-white flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-black text-[#B8F338] font-mono-tech text-[11px] font-bold px-2 py-0.5">
                      Q0{qIndex + 1} // STAGE 0{q.stage}
                    </span>
                    <span className="nb-tag text-[11px]">{q.topic}</span>
                  </div>

                  <p className="font-mono-tech text-sm font-bold text-black leading-snug">
                    {q.question}
                  </p>

                  {q.codeSnippet && (
                    <pre className="bg-black text-[#B8F338] p-3 font-code text-xs overflow-x-auto border-2 border-black m-0">
                      {q.codeSnippet}
                    </pre>
                  )}

                  <div className="space-y-2 pt-1">
                    {q.options.map((opt, idx) => {
                      const isChosen = chosen === idx;
                      const isCorrect = idx === q.correctIndex;
                      let bgClass = 'bg-white hover:bg-[#F4F4F4]';
                      if (!submitted && isChosen) {
                        bgClass = 'bg-[#B8F338]';
                      } else if (submitted && isCorrect) {
                        bgClass = 'bg-[#B8F338]';
                      } else if (submitted && isChosen && !isCorrect) {
                        bgClass = 'bg-[#FF7EB6]';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectOption(q.id, idx)}
                          className={`w-full text-left p-3 border-2 border-black font-mono-tech text-xs cursor-pointer flex items-start gap-2.5 transition-colors ${bgClass}`}
                        >
                          <span className="font-bold shrink-0">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span className="flex-1 leading-relaxed">{opt}</span>
                          {submitted && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-black" />
                          )}
                          {submitted && isChosen && !isCorrect && (
                            <XCircle className="w-4 h-4 shrink-0 text-black" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {submitted && (
                  <div className="p-3 bg-[#F4F4F4] border-2 border-black font-mono-tech text-xs text-black">
                    <span className="font-bold text-[#7B4BFF]">PENJELASAN: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border-[3px] border-black p-5 nb-shadow">
            <p className="font-mono-tech text-xs text-[#4A4A4A]">
              {allAnswered
                ? 'Semua soal telah dijawab! Klik tombol di kanan untuk melihat jalur kurikulum adaptif Anda.'
                : `Jawab ${DIAGNOSTIC_QUESTIONS.length - answeredCount} soal lagi untuk menyelesaikan tes diagnostik.`}
            </p>
            <button
              onClick={handleSubmit}
              disabled={!allAnswered}
              className="nb-btn nb-btn-primary px-6 py-3.5 text-xs sm:text-sm shrink-0"
            >
              <span>HITUNG PENEMPATAN KURIKULUM</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
