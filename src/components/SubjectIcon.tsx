import {
  Atom,
  BookOpen,
  Calculator,
  Compass,
  Cpu,
  Dna,
  Feather,
  FlaskConical,
  Landmark,
} from 'lucide-react';
import type { SubjectAccentColor, SubjectBadgeColor, SubjectIconKey } from '../types';

export function SubjectIcon({
  iconKey,
  className = 'w-6 h-6',
}: {
  iconKey: SubjectIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case 'atom':
      return <Atom className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'dna':
      return <Dna className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'feather':
      return <Feather className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'book':
    default:
      return <BookOpen className={className} />;
  }
}

export function getTeacherBadgeClasses(color: SubjectBadgeColor): string {
  switch (color) {
    case 'purple':
      return 'bg-purple-600/25 text-purple-200 border border-purple-400/50';
    case 'emerald':
      return 'bg-emerald-600/25 text-emerald-200 border border-emerald-400/50';
    case 'amber':
      return 'bg-amber-600/25 text-amber-200 border border-amber-400/50';
    case 'rose':
      return 'bg-rose-600/25 text-rose-200 border border-rose-400/50';
    case 'cyan':
      return 'bg-cyan-600/25 text-cyan-200 border border-cyan-400/50';
    case 'blue':
    default:
      return 'bg-blue-600/30 text-blue-100 border border-blue-400/60';
  }
}

export function getSubjectAccentClasses(color: SubjectAccentColor): {
  iconBg: string;
  text: string;
  ring: string;
} {
  switch (color) {
    case 'purple':
      return {
        iconBg: 'bg-purple-500/20 text-purple-300 border border-purple-400/35',
        text: 'text-purple-300',
        ring: 'from-purple-500/15 to-transparent',
      };
    case 'emerald':
      return {
        iconBg: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35',
        text: 'text-emerald-300',
        ring: 'from-emerald-500/15 to-transparent',
      };
    case 'cyan':
      return {
        iconBg: 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/35',
        text: 'text-cyan-300',
        ring: 'from-cyan-500/15 to-transparent',
      };
    case 'amber':
      return {
        iconBg: 'bg-amber-500/20 text-amber-300 border border-amber-400/35',
        text: 'text-amber-300',
        ring: 'from-amber-500/15 to-transparent',
      };
    case 'rose':
      return {
        iconBg: 'bg-rose-500/20 text-rose-300 border border-rose-400/35',
        text: 'text-rose-300',
        ring: 'from-rose-500/15 to-transparent',
      };
    case 'indigo':
      return {
        iconBg: 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/35',
        text: 'text-indigo-300',
        ring: 'from-indigo-500/15 to-transparent',
      };
    case 'gold':
      return {
        iconBg: 'bg-[#F5C542]/20 text-[#F5C542] border border-[#F5C542]/40',
        text: 'text-[#F5C542]',
        ring: 'from-[#F5C542]/15 to-transparent',
      };
    case 'blue':
    default:
      return {
        iconBg: 'bg-blue-500/20 text-blue-300 border border-blue-400/35',
        text: 'text-blue-300',
        ring: 'from-blue-500/15 to-transparent',
      };
  }
}
