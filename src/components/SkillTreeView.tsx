import React from 'react';
import { ArrowRight, CheckCircle2, Flame, Lock, Target, Trophy } from 'lucide-react';
import { CURRICULUM_STAGES, SKILL_TREE_NODES } from '../data/platformData';
import { SkillNode, UserState } from '../types/platform';

interface SkillTreeViewProps {
  userState: UserState;
  onOpenLab: (labId: string) => void;
  onOpenCapstone: (capstoneId: string) => void;
  onUpdateWeeklyGoal: (goal: number) => void;
}

export const SkillTreeView: React.FC<SkillTreeViewProps> = ({
  userState,
  onOpenLab,
  onOpenCapstone,
  onUpdateWeeklyGoal,
}) => {
  const isNodeMastered = (node: SkillNode): boolean => {
    const diagScore = userState.diagnosticScores[node.stage] ?? 0;
    if (node.linkedLabId && userState.completedLabs.includes(node.linkedLabId)) {
      return true;
    }
    if (
      node.linkedCapstoneId &&
      userState.capstoneSubmissions[node.linkedCapstoneId]?.verified
    ) {
      return true;
    }
    if (!node.linkedCapstoneId && diagScore >= 100 && node.stage <= 2) {
      return true;
    }
    return false;
  };

  const totalXp = SKILL_TREE_NODES.reduce((sum, n) => sum + n.xp, 0);
  const earnedXp = SKILL_TREE_NODES.reduce(
    (sum, n) => (isNodeMastered(n) ? sum + n.xp : sum),
    0
  );
  const masteredCount = SKILL_TREE_NODES.filter(isNodeMastered).length;
  const weeklyPct = Math.min(
    100,
    Math.round((userState.weeklyCompletedModules / Math.max(1, userState.weeklyGoalModules)) * 100)
  );

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-[65fr_35fr] border-b-[3px] border-black">
        <div className="nb-grid-white p-6 sm:p-8 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-black space-y-3">
          <span className="nb-status-badge">PROGRESS TRACKING &amp; GAMIFIKASI RINGAN</span>
          <h1 className="font-display text-3xl sm:text-4xl text-black">
            INTERACTIVE SKILL TREE
          </h1>
          <p className="font-mono-tech text-xs sm:text-sm text-[#4A4A4A] max-w-2xl">
            Visualisasi penguasaan kompetensi dari Python &amp; NumPy hingga PyTorch, RAG, AI Agents, dan MLOps. Klik node mana saja untuk langsung melatih modul atau proyek Capstonenya.
          </p>
        </div>

        <div className="bg-[#B8F338] p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-display text-lg text-black">
              <Target className="w-5 h-5" /> WEEKLY GOAL
            </span>
            <span className="bg-black text-[#B8F338] font-mono-tech text-xs font-bold px-2.5 py-0.5">
              {userState.weeklyCompletedModules} / {userState.weeklyGoalModules} MODUL
            </span>
          </div>

          <div className="w-full h-5 bg-white border-2 border-black">
            <div
              className="h-full bg-[#7B4BFF] transition-all"
              style={{ width: `${weeklyPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-mono-tech text-[11px] font-bold">TARGET FLEKSIBEL:</span>
            <div className="flex gap-1.5">
              {[2, 4, 6].map((goal) => (
                <button
                  key={goal}
                  onClick={() => onUpdateWeeklyGoal(goal)}
                  className={`px-2.5 py-1 border-2 border-black font-mono-tech text-xs font-bold cursor-pointer ${
                    userState.weeklyGoalModules === goal
                      ? 'bg-black text-[#B8F338]'
                      : 'bg-white text-black'
                  }`}
                >
                  {goal}/MG
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 border-b-[3px] border-black divide-y-[3px] sm:divide-y-0 sm:divide-x-[3px] divide-black bg-[#F4F4F4]">
        <div className="p-5 flex items-center justify-between">
          <div>
            <div className="font-mono-tech text-[11px] font-bold text-[#4A4A4A]">COMPETENCY XP</div>
            <div className="font-display text-2xl text-black">
              {earnedXp} / {totalXp} XP
            </div>
          </div>
          <Trophy className="w-8 h-8 text-[#7B4BFF]" />
        </div>
        <div className="p-5 flex items-center justify-between">
          <div>
            <div className="font-mono-tech text-[11px] font-bold text-[#4A4A4A]">SKILLS MASTERED</div>
            <div className="font-display text-2xl text-black">
              {masteredCount} / {SKILL_TREE_NODES.length} NODES
            </div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-black" />
        </div>
        <div className="p-5 flex items-center justify-between">
          <div>
            <div className="font-mono-tech text-[11px] font-bold text-[#4A4A4A]">LEARNING STREAK</div>
            <div className="font-display text-2xl text-black">5 DAYS ACTIVE</div>
          </div>
          <Flame className="w-8 h-8 text-[#FF7EB6] fill-[#FF7EB6]" />
        </div>
      </div>

      <div className="p-6 sm:p-8 bg-white space-y-8">
        {CURRICULUM_STAGES.map((stage) => {
          const nodes = SKILL_TREE_NODES.filter((n) => n.stage === stage.stage);
          const stageColor =
            stage.stage === 1
              ? 'bg-[#F4F4F4]'
              : stage.stage === 2
              ? 'bg-[#FF7EB6]'
              : stage.stage === 3
              ? 'bg-[#B8F338]'
              : 'bg-[#7B4BFF] text-white';

          return (
            <div key={stage.stage} className="border-[3px] border-black nb-shadow">
              <div
                className={`px-5 py-3 border-b-[3px] border-black flex flex-wrap items-center justify-between gap-2 ${stageColor}`}
              >
                <div className="flex items-center gap-3">
                  <span className="bg-black text-white font-mono-tech text-xs font-bold px-2.5 py-0.5">
                    {stage.code}
                  </span>
                  <h2 className="font-display text-lg sm:text-xl">{stage.title}</h2>
                </div>
                <span className="font-mono-tech text-xs font-bold">{stage.duration}</span>
              </div>

              <div className="p-5 bg-white grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {nodes.map((node) => {
                  const mastered = isNodeMastered(node);
                  const prereqsMet = node.prerequisites.every((pId) => {
                    const pNode = SKILL_TREE_NODES.find((x) => x.id === pId);
                    return pNode ? isNodeMastered(pNode) : true;
                  });

                  return (
                    <div
                      key={node.id}
                      className={`p-4 border-2 border-black nb-shadow-sm flex flex-col justify-between gap-4 ${
                        mastered ? 'bg-[#B8F338]' : prereqsMet ? 'bg-white' : 'bg-[#F4F4F4]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[10px] font-bold bg-black text-white px-2 py-0.5">
                            {node.category}
                          </span>
                          <span className="font-mono-tech text-xs font-bold">+{node.xp} XP</span>
                        </div>

                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base text-black leading-snug">
                            {node.label}
                          </h3>
                          {mastered ? (
                            <CheckCircle2 className="w-5 h-5 shrink-0 text-black" />
                          ) : !prereqsMet ? (
                            <Lock className="w-4 h-4 shrink-0 text-[#4A4A4A]" />
                          ) : null}
                        </div>

                        {node.prerequisites.length > 0 && (
                          <div className="font-mono-tech text-[10px] text-[#4A4A4A]">
                            REQUIRES:{' '}
                            {node.prerequisites
                              .map((p) => SKILL_TREE_NODES.find((x) => x.id === p)?.label)
                              .join(' + ')}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {node.linkedLabId && (
                          <button
                            onClick={() => onOpenLab(node.linkedLabId!)}
                            className="nb-btn nb-btn-secondary px-3 py-1.5 text-[11px]"
                          >
                            <span>{mastered ? 'REVIEW LAB' : 'OPEN LAB'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {node.linkedCapstoneId && (
                          <button
                            onClick={() => onOpenCapstone(node.linkedCapstoneId!)}
                            className="nb-btn nb-btn-pink px-3 py-1.5 text-[11px]"
                          >
                            <span>CAPSTONE</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
