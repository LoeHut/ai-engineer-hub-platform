import React from 'react';
import { Award, BookOpen, Code2, Github } from 'lucide-react';
import { AppView } from '../types/platform';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full border-t-[3px] border-black bg-white">
      <div className="flex flex-col md:flex-row items-stretch justify-between">
        {/* Left: Lime Logo Box */}
        <button
          onClick={() => onNavigate('overview')}
          className="flex items-center justify-center md:justify-start gap-2.5 px-6 py-4 bg-[#B8F338] border-b-[2px] md:border-b-0 md:border-r-[3px] border-black cursor-pointer hover:bg-[#c8f85c] transition-colors shrink-0"
        >
          <span className="inline-flex items-center justify-center w-6 h-6 bg-black text-[#B8F338] font-mono-tech font-bold text-[11px]">
            &lt;/&gt;
          </span>
          <span className="font-display text-sm text-black">AIENGINEERHUB</span>
        </button>

        {/* Center: Copyright */}
        <div className="flex-1 flex items-center justify-center px-6 py-4 text-center border-b-[2px] md:border-b-0 border-black">
          <p className="font-mono-tech text-xs text-[#4A4A4A]">
            © 2026 AIEngineerHub. Learn by Shipping Production AI Systems.
          </p>
        </div>

        {/* Right: 4 Square Neo-Brutalist Icon Buttons */}
        <div className="flex items-center justify-center gap-2.5 px-6 py-3.5 md:border-l-[3px] border-black bg-[#F4F4F4]">
          <button
            onClick={() => onNavigate('sandbox')}
            className="nb-icon-btn bg-white"
            title="Coding Sandbox"
            aria-label="Coding Sandbox"
          >
            <Code2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('capstone')}
            className="nb-icon-btn bg-white"
            title="Capstone Auto-Grader"
            aria-label="Capstone Auto-Grader"
          >
            <Award className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('skill-tree')}
            className="nb-icon-btn bg-white"
            title="Skill Tree & Curriculum"
            aria-label="Skill Tree"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('portfolio')}
            className="nb-icon-btn bg-white"
            title="Verified Public Portfolio"
            aria-label="Verified Portfolio"
          >
            <Github className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
};
