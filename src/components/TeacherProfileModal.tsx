import {
  Award,
  BookOpen,
  Briefcase,
  Camera,
  GraduationCap,
  MessageSquareQuote,
  X,
} from 'lucide-react';
import { isValidImageSrc } from '../data/defaults';
import type { TeacherRecord } from '../types';
import { SafeImage } from './SafeImage';
import { getTeacherBadgeClasses } from './SubjectIcon';

interface TeacherProfileModalProps {
  teacher: TeacherRecord;
  onClose: () => void;
  onApplyNow: () => void;
}

export function TeacherProfileModal({ teacher, onClose, onApplyNow }: TeacherProfileModalProps) {
  const safePhoto = teacher.photoUrl && isValidImageSrc(teacher.photoUrl) ? teacher.photoUrl : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-gradient-to-b from-[#0E1E44] to-[#081229] border border-[#F5C542]/50 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 bg-[#0A1633]/90 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 ${getTeacherBadgeClasses(
                teacher.subjectColor
              )}`}
            >
              {teacher.subjectLabel}
            </span>
            <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#F5C542]/20 text-[#FDE047] border border-[#F5C542]/50 whitespace-nowrap shrink-0">
              {teacher.experience}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close teacher profile"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            {/* Full poster/photo */}
            <div className="md:col-span-5 flex flex-col">
              <div className="relative w-full aspect-[4/5] md:h-full min-h-[280px] rounded-xl overflow-hidden border border-white/15 bg-[#060E21] flex items-center justify-center">
                <SafeImage
                  src={safePhoto}
                  alt={`${teacher.name} portrait`}
                  className="w-full h-full object-contain"
                  fallback={
                    <div className="flex flex-col items-center justify-center text-center p-6 text-slate-300">
                      <div className="w-16 h-16 rounded-2xl bg-slate-700/80 border border-white/15 flex items-center justify-center mb-3 text-slate-400">
                        <Camera className="w-8 h-8" />
                      </div>
                      <p className="font-semibold tracking-wide text-sm text-slate-200">
                        Photo Unavailable
                      </p>
                    </div>
                  }
                />
              </div>
            </div>

            {/* Name & primary intro */}
            <div className="md:col-span-7 flex flex-col justify-center space-y-4">
              <div>
                <h2
                  id="teacher-modal-title"
                  className="font-display text-3xl sm:text-4xl font-bold italic text-gradient-faculty"
                >
                  {teacher.name}
                </h2>
                <p className="mt-2 text-lg italic text-[#FDE047] font-medium">
                  &ldquo;{teacher.shortBio}&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold tracking-wide mb-1.5">
                    <Briefcase className="w-4 h-4" />
                    Experience
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {teacher.experienceDetails || teacher.experience}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="flex items-center gap-2 text-[#F5C542] text-xs font-semibold tracking-wide mb-1.5">
                    <GraduationCap className="w-4 h-4" />
                    Classes Taught
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {teacher.classesTaught || 'Class 6th to F.Sc'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Teaching style & results */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-purple-950/35 border border-purple-400/25">
              <div className="flex items-center gap-2 text-purple-200 text-sm font-semibold mb-2">
                <BookOpen className="w-4 h-4 text-[#F5C542]" />
                Teaching Style
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {teacher.teachingStyle ||
                  'Concept-based, supportive, and practical classroom instruction.'}
              </p>
            </div>

            <div className="p-5 rounded-xl bg-emerald-950/30 border border-emerald-400/25">
              <div className="flex items-center gap-2 text-emerald-200 text-sm font-semibold mb-2">
                <Award className="w-4 h-4 text-emerald-400" />
                Student Results
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {teacher.studentResults ||
                  'Consistent top board results and strong conceptual foundations.'}
              </p>
            </div>
          </div>

          {/* Written Message */}
          {teacher.videoMessage && (
            <div className="p-5 rounded-xl bg-white/[0.04] border border-[#F5C542]/30 space-y-2">
              <div className="flex items-center gap-2 text-[#FDE047] text-sm font-semibold">
                <MessageSquareQuote className="w-4 h-4" />
                Message For Students
              </div>
              <p className="text-slate-100 italic leading-relaxed text-[15px]">
                &ldquo;{teacher.videoMessage}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-[#0A1633]/90 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-white/20 text-slate-200 hover:bg-white/10 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Close Profile
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onApplyNow();
            }}
            className="btn-gold-glow px-5 py-2 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Apply for Admission
          </button>
        </div>
      </div>
    </div>
  );
}
