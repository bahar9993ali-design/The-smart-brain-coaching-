import { lazy, Suspense, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { AdmissionForm } from './components/AdmissionForm';

const AdminDashboardModal = lazy(() =>
  import('./components/AdminDashboardModal').then((m) => ({ default: m.AdminDashboardModal }))
);
import { SafeImage } from './components/SafeImage';
import { SectionErrorBoundary } from './components/SectionErrorBoundary';
import {
  getSubjectAccentClasses,
  getTeacherBadgeClasses,
  SubjectIcon,
} from './components/SubjectIcon';
import { TeacherProfileModal } from './components/TeacherProfileModal';
import { buildWhatsAppNumberUrl, isValidImageSrc } from './data/defaults';
import type {
  ApplicationRecord,
  GalleryItem,
  HomeConfig,
  SubjectRecord,
  TeacherRecord,
} from './types';
import {
  loadApplications,
  loadGallery,
  loadHomeConfig,
  loadSubjects,
  loadTeachers,
  saveApplications,
  saveGallery,
  saveHomeConfig,
  saveTeachers,
} from './utils/storage';

function TeacherCardImage({ teacher }: { teacher: TeacherRecord }) {
  const validPhoto = teacher.photoUrl && isValidImageSrc(teacher.photoUrl) ? teacher.photoUrl : '';

  return (
    <div className="relative w-full aspect-square bg-[#071127] border-b border-white/10 overflow-hidden flex items-center justify-center">
      <SafeImage
        src={validPhoto}
        alt={`${teacher.name} — ${teacher.subjectLabel}`}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
        fallback={
          <div className="w-full h-full bg-gradient-to-br from-slate-700/90 via-slate-800/95 to-slate-900 flex flex-col items-center justify-center px-5 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-600/45 border border-white/15 flex items-center justify-center text-slate-300 mb-3">
              <Camera className="w-7 h-7" />
            </div>
            <p className="text-xs font-bold tracking-wider text-slate-200">Photo Not Available</p>
          </div>
        }
      />
    </div>
  );
}

export default function App() {
  const [teachers, setTeachers] = useState<TeacherRecord[]>(() => loadTeachers());
  const [subjects] = useState<SubjectRecord[]>(() => loadSubjects());
  const [gallery, setGallery] = useState<GalleryItem[]>(() => loadGallery());
  const [homeConfig, setHomeConfig] = useState<HomeConfig>(() => loadHomeConfig());
  const [applications, setApplications] = useState<ApplicationRecord[]>(() => loadApplications());

  const [selectedTeacher, setSelectedTeacher] = useState<TeacherRecord | null>(null);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const handleSaveTeachers = (next: TeacherRecord[]) => {
    const ok = saveTeachers(next);
    if (ok) setTeachers(next);
    return ok;
  };

  const handleSaveGallery = (next: GalleryItem[]) => {
    const ok = saveGallery(next);
    if (ok) setGallery(next);
    return ok;
  };

  const handleSaveHomeConfig = (next: HomeConfig) => {
    const ok = saveHomeConfig(next);
    if (ok) setHomeConfig(next);
    return ok;
  };

  const handleSaveApplications = (next: ApplicationRecord[]) => {
    const ok = saveApplications(next);
    if (ok) setApplications(next);
    return ok;
  };

  const handleAddApplication = (record: ApplicationRecord) => {
    return handleSaveApplications([record, ...applications]);
  };

  const scrollToAdmissions = () => {
    document.getElementById('admissions')?.scrollIntoView({ behavior: 'smooth' });
  };

  const whatsappDirectUrl = buildWhatsAppNumberUrl(
    homeConfig.whatsappInternational,
    `Hello! I would like admission details for ${homeConfig.academyName}.`
  );

  return (
    <div className="min-h-screen bg-[#060E21] text-white flex flex-col">
      {/* Top Bar — Clean single-row 3-zone contract */}
      <header className="sticky top-0 z-40 h-16 bg-[#060E21]/88 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg sm:text-xl font-bold italic text-[#F5C542] whitespace-nowrap shrink-0 hover:text-[#FFE082] transition-colors"
          >
            {homeConfig.shortName}
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200"
          >
            <a
              href="#classes"
              className="hover:text-[#F5C542] transition-colors whitespace-nowrap shrink-0"
            >
              Classes
            </a>
            <a
              href="#teachers"
              className="hover:text-[#F5C542] transition-colors whitespace-nowrap shrink-0"
            >
              Teachers
            </a>
            <a
              href="#gallery"
              className="hover:text-[#F5C542] transition-colors whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
            <a
              href="#admissions"
              className="hover:text-[#F5C542] transition-colors whitespace-nowrap shrink-0"
            >
              Admissions
            </a>
            <a
              href="#contact"
              className="hover:text-[#F5C542] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          <button
            type="button"
            onClick={scrollToAdmissions}
            className="btn-gold-glow px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Apply Now
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* HERO / HOME SECTION */}
        <SectionErrorBoundary sectionName="Home">
          <section className="relative overflow-hidden border-b border-white/10">
            <SafeImage
              src="/src/assets/images/hero_library_bg_1798215829050.jpg"
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#060E21]/78 via-[#0B1736]/80 to-[#060E21]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2E1065]/45 via-transparent to-[#0B1736]/60" />

            <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-16 sm:pt-28 sm:pb-24">
              <div className="max-w-4xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#FDE047] tracking-wide mb-5">
                  <GraduationCap className="w-4 h-4 text-[#F5C542] shrink-0" />
                  <span>{homeConfig.address}</span>
                </div>

                <h1
                  className="font-display font-extrabold italic tracking-tight text-gradient-hero leading-[1.08]"
                  style={{ fontSize: 'clamp(2.35rem, 5.2vw, 4.35rem)' }}
                >
                  {homeConfig.academyName}
                </h1>

                <p className="mt-4 font-display italic font-semibold text-xl sm:text-3xl text-[#F5C542]">
                  {homeConfig.tagline}
                </p>

                <p className="mt-3 text-base sm:text-xl text-slate-100 font-medium max-w-2xl mx-auto leading-relaxed">
                  {homeConfig.admissionsHeadline} — {homeConfig.classesRange}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#F5C542]" />
                    New Session Start:{' '}
                    <strong className="text-white">{homeConfig.sessionStartDate}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#F5C542]" />
                    Time: <strong className="text-white">{homeConfig.sessionTime}</strong>
                  </span>
                </div>

                <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={scrollToAdmissions}
                    className="btn-gold-glow w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm sm:text-base font-bold tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    APPLY NOW
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp-glow w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl text-sm sm:text-base font-bold tracking-wide whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-5 h-5" />
                    WHATSAPP US
                  </a>
                </div>
              </div>

              {/* 4 Full-Width Key Boxes */}
              <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-5xl mx-auto">
                {[
                  { value: homeConfig.classesRange, label: 'Fresh Classes' },
                  { value: `${teachers.length} Expert`, label: 'Teachers' },
                  { value: `${subjects.length}`, label: 'Core Subjects' },
                  { value: '100%', label: 'SLOs Based Focus' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="academy-card rounded-2xl bg-[#0B1736]/82 border border-white/15 px-5 py-6 text-center backdrop-blur-sm"
                  >
                    <p className="font-display text-xl sm:text-2xl font-bold italic text-[#F5C542] tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-200">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </SectionErrorBoundary>

        {/* CLASSES & ACADEMY FEATURES SECTION */}
        <SectionErrorBoundary sectionName="Classes">
          <section
            id="classes"
            className="relative overflow-hidden py-20 sm:py-24 border-b border-white/10"
          >
            <SafeImage
              src="/src/assets/images/subjects_books_bg_1798215829311.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-22"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#060E21]/92 via-[#0A1938]/92 to-[#0F1035]/95" />

            <div className="relative max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
              <div className="text-center max-w-3xl mx-auto">
                <h2
                  className="font-display font-extrabold italic text-gradient-subjects leading-tight"
                  style={{ fontSize: 'clamp(2rem, 4vw, 3.1rem)' }}
                >
                  {homeConfig.admissionsHeadline}
                </h2>
                <p className="mt-3 text-base sm:text-lg text-slate-200 italic">
                  Fresh Classes: {homeConfig.classesRange} · Starting {homeConfig.sessionStartDate}{' '}
                  at {homeConfig.sessionTime}
                </p>
              </div>

              {/* Highlights Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {homeConfig.highlights.map((feature, idx) => (
                  <div
                    key={`${feature}-${idx}`}
                    className="academy-card rounded-2xl bg-[#0B1736]/88 border border-white/15 p-5 flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F5C542]/18 border border-[#F5C542]/45 text-[#F5C542] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="font-semibold text-white text-sm sm:text-base">{feature}</p>
                  </div>
                ))}
              </div>

              {/* Subjects Grid */}
              <div>
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <h3 className="font-display text-2xl sm:text-3xl font-bold italic text-[#FDE047]">
                    Subjects Offered
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-300">
                    Comprehensive academic coaching for board examinations, science foundations, and
                    fluent English communication.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {subjects.map((subject) => {
                    const accent = getSubjectAccentClasses(subject.accentColor);
                    return (
                      <div
                        key={subject.id}
                        className={`academy-card rounded-2xl bg-gradient-to-br ${accent.ring} bg-[#0B1736]/88 border border-white/15 p-6 flex items-start gap-4`}
                      >
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accent.iconBg}`}
                        >
                          <SubjectIcon iconKey={subject.iconKey} className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display text-xl font-bold text-white leading-snug">
                            {subject.name}
                          </h4>
                          <p
                            className={`mt-1.5 text-sm italic font-medium leading-relaxed ${accent.text}`}
                          >
                            {subject.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </SectionErrorBoundary>

        {/* TEACHERS / FACULTY SECTION */}
        <SectionErrorBoundary sectionName="Teachers">
          <section
            id="teachers"
            className="relative overflow-hidden py-20 sm:py-24 border-b border-white/10"
          >
            <SafeImage
              src="/src/assets/images/faculty_cap_bg_1798215827292.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#1E1042]/94 via-[#0B1736]/93 to-[#230B3A]/95" />

            <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <h2
                  className="font-display font-extrabold italic text-gradient-faculty leading-tight"
                  style={{ fontSize: 'clamp(2rem, 4vw, 3.1rem)' }}
                >
                  MEET OUR ELITE FACULTY
                </h2>
                <p className="mt-3 text-lg sm:text-xl italic font-medium text-[#FDE047]">
                  Experienced Teachers Dedicated to Conceptual Learning and Better Results
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {teachers.map((teacher) => (
                  <article
                    key={teacher.id}
                    className="group academy-card rounded-2xl overflow-hidden bg-[#0D1A3B]/90 border border-white/15 flex flex-col"
                  >
                    <TeacherCardImage teacher={teacher} />

                    <div className="p-6 flex flex-col flex-1 gap-3.5">
                      <h3 className="font-display text-2xl font-bold text-white leading-snug">
                        {teacher.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide whitespace-nowrap ${getTeacherBadgeClasses(
                            teacher.subjectColor
                          )}`}
                        >
                          {teacher.subjectLabel}
                        </span>
                        <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#F5C542]/20 text-[#FDE047] border border-[#F5C542]/50 whitespace-nowrap">
                          {teacher.experience}
                        </span>
                      </div>

                      <p className="text-sm italic text-slate-200 leading-relaxed flex-1">
                        &ldquo;{teacher.shortBio}&rdquo;
                      </p>

                      <button
                        type="button"
                        onClick={() => setSelectedTeacher(teacher)}
                        className="mt-2 w-full py-2.5 px-4 rounded-xl border border-[#F5C542]/55 bg-[#F5C542]/10 hover:bg-[#F5C542] text-[#FDE047] hover:text-[#060E21] text-xs font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                      >
                        VIEW PROFILE
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </SectionErrorBoundary>

        {/* GALLERY SECTION */}
        <SectionErrorBoundary sectionName="Gallery">
          <section
            id="gallery"
            className="relative overflow-hidden py-20 sm:py-24 border-b border-white/10 bg-gradient-to-br from-[#060E21] via-[#13113A] to-[#0B1736]"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <h2
                  className="font-display font-extrabold italic text-gradient-subjects leading-tight"
                  style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
                >
                  Photo Gallery
                </h2>
                <p className="mt-3 text-base sm:text-lg text-slate-200 italic">
                  Faculty spotlights, campus moments, and academic achievements.
                </p>
              </div>

              {gallery.length === 0 ? (
                <div className="max-w-2xl mx-auto rounded-2xl bg-[#0D1A3B]/75 border border-white/15 p-10 text-center text-slate-300 text-sm">
                  Gallery photos will appear here soon.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {gallery.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="group academy-card rounded-2xl overflow-hidden bg-[#0D1A3B]/90 border border-white/15 text-left cursor-pointer flex flex-col"
                    >
                      <div className="aspect-square bg-[#060E21] overflow-hidden">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-display text-lg font-bold text-white truncate">
                          {item.title}
                        </h3>
                        {item.caption && (
                          <p className="mt-1 text-xs text-slate-300 line-clamp-2">{item.caption}</p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </SectionErrorBoundary>

        {/* ADMISSIONS / APPLY NOW SECTION */}
        <SectionErrorBoundary sectionName="Admissions">
          <section
            id="admissions"
            className="relative overflow-hidden py-20 sm:py-24 border-b border-white/10"
          >
            <SafeImage
              src="/src/assets/images/admission_campus_bg_1798215829644.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#1C0F3B]/92 via-[#07122B]/90 to-[#0B1736]/95" />

            <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <h2
                  className="font-display font-extrabold italic text-gradient-admission animate-admission-blink leading-tight"
                  style={{ fontSize: 'clamp(1.95rem, 4vw, 3.1rem)' }}
                >
                  {homeConfig.admissionsHeadline}
                </h2>
                <p className="mt-3 text-base sm:text-lg text-slate-200 italic">
                  {homeConfig.admissionsSubtext}
                </p>
              </div>

              <AdmissionForm
                subjects={subjects}
                homeConfig={homeConfig}
                onSubmitApplication={handleAddApplication}
              />
            </div>
          </section>
        </SectionErrorBoundary>
      </main>

      {/* FOOTER / CONTACT */}
      <footer id="contact" className="bg-[#040915] border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2">
            <p className="font-display text-2xl font-bold italic text-[#F5C542]">
              {homeConfig.academyName}
            </p>
            <p className="flex items-center gap-2 text-sm text-slate-300">
              <MapPin className="w-4 h-4 text-[#F5C542] shrink-0" />
              {homeConfig.address}
            </p>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300 font-mono-tabular">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-[#F5C542]" />
                {homeConfig.contactPrimary}
              </span>
              {homeConfig.contactSecondary && <span>{homeConfig.contactSecondary}</span>}
            </p>
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} {homeConfig.academyName}. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/40 text-emerald-200 text-sm font-medium transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp {homeConfig.contactPrimary}
            </a>

            <a
              href={homeConfig.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/35 border border-blue-400/40 text-blue-200 text-sm font-medium transition-colors whitespace-nowrap"
            >
              Facebook Page
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 hover:border-[#F5C542]/50 text-slate-400 hover:text-[#FDE047] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              Admin
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Green WhatsApp Button */}
      <a
        href={whatsappDirectUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp ${homeConfig.contactPrimary}`}
        className="fixed bottom-5 right-5 z-40 btn-whatsapp-glow w-14 h-14 rounded-full flex items-center justify-center shadow-2xl"
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* Gallery Lightbox */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-[#09152E] border border-[#F5C542]/40 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/65 text-white hover:bg-black/85 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-black flex items-center justify-center max-h-[75vh] min-h-[160px]">
              <SafeImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="p-5">
              <h3 className="font-display text-xl font-bold text-[#FDE047]">
                {lightboxItem.title}
              </h3>
              {lightboxItem.caption && (
                <p className="mt-1 text-sm text-slate-200">{lightboxItem.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Teacher Profile Modal */}
      {selectedTeacher && (
        <TeacherProfileModal
          teacher={selectedTeacher}
          onClose={() => setSelectedTeacher(null)}
          onApplyNow={scrollToAdmissions}
        />
      )}

      {/* Admin Dashboard Modal (lazy-loaded on click) */}
      {adminOpen && (
        <Suspense fallback={null}>
          <AdminDashboardModal
            open={adminOpen}
            onClose={() => setAdminOpen(false)}
            teachers={teachers}
            subjects={subjects}
            gallery={gallery}
            homeConfig={homeConfig}
            applications={applications}
            onSaveTeachers={handleSaveTeachers}
            onSaveGallery={handleSaveGallery}
            onSaveHomeConfig={handleSaveHomeConfig}
            onSaveApplications={handleSaveApplications}
          />
        </Suspense>
      )}
    </div>
  );
}
