import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  Download,
  Edit3,
  FileText,
  Home,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  buildWhatsAppNumberUrl,
  CLASS_OPTIONS,
  escapeCsvCell,
  isValidImageSrc,
  slugifyId,
} from '../data/defaults';
import {
  LIMITS,
  type ApplicationRecord,
  type ApplicationStatus,
  type GalleryItem,
  type HomeConfig,
  type SubjectBadgeColor,
  type SubjectRecord,
  type TeacherRecord,
} from '../types';
import {
  clearLegacyLockout,
  compressImageFile,
  updateAdminPassword,
  verifyAdminPassword,
} from '../utils/storage';
import { SafeImage } from './SafeImage';

interface AdminDashboardModalProps {
  open: boolean;
  onClose: () => void;
  teachers: TeacherRecord[];
  subjects: SubjectRecord[];
  gallery: GalleryItem[];
  homeConfig: HomeConfig;
  applications: ApplicationRecord[];
  onSaveTeachers: (next: TeacherRecord[]) => boolean;
  onSaveGallery: (next: GalleryItem[]) => boolean;
  onSaveHomeConfig: (next: HomeConfig) => boolean;
  onSaveApplications: (next: ApplicationRecord[]) => boolean;
}

type AdminTab = 'teachers' | 'gallery' | 'home' | 'applications' | 'password';

interface PendingDelete {
  kind: 'teacher' | 'gallery' | 'application';
  id: string;
  label: string;
}

const BADGE_COLORS: SubjectBadgeColor[] = ['blue', 'purple', 'emerald', 'amber', 'rose', 'cyan'];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
}

function createTeacherDraft(nextSort: number): TeacherRecord {
  return {
    id: '',
    name: '',
    subjectLabel: '',
    subjectColor: 'blue',
    experience: '',
    shortBio: '',
    photoUrl: '',
    isSlotEmpty: false,
    experienceDetails: '',
    teachingStyle: '',
    classesTaught: 'Class 6th to F.Sc',
    studentResults: '',
    videoMessage: '',
    sortOrder: nextSort,
  };
}

export function AdminDashboardModal({
  open,
  onClose,
  teachers,
  subjects,
  gallery,
  homeConfig,
  applications,
  onSaveTeachers,
  onSaveGallery,
  onSaveHomeConfig,
  onSaveApplications,
}: AdminDashboardModalProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [checkingLogin, setCheckingLogin] = useState(false);

  const [tab, setTab] = useState<AdminTab>('teachers');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  // Teacher Editor
  const [teacherDraft, setTeacherDraft] = useState<TeacherRecord | null>(null);
  const [uploadingTeacherImg, setUploadingTeacherImg] = useState(false);

  // Gallery Form
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryImgUrl, setGalleryImgUrl] = useState('');
  const [uploadingGalleryImg, setUploadingGalleryImg] = useState(false);

  // Home Page Config Form
  const [homeDraft, setHomeDraft] = useState<HomeConfig>(homeConfig);
  const [highlightsText, setHighlightsText] = useState(homeConfig.highlights.join('\n'));

  // Applications filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('ALL');
  const [filterSubject, setFilterSubject] = useState('ALL');

  // Change Password Form
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // Clear any legacy lockout state saved by an earlier version
  useEffect(() => {
    if (!open) return;
    clearLegacyLockout();
  }, [open]);

  const clearFeedback = () => {
    setNotice('');
    setErrorMsg('');
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setCheckingLogin(true);
    try {
      const ok = await verifyAdminPassword(passwordInput.trim());
      if (!ok) {
        setPasswordInput('');
        setLoginError('Wrong Password, Try Again');
        return;
      }
      setAuthenticated(true);
      setPasswordInput('');
      setHomeDraft(homeConfig);
      setHighlightsText(homeConfig.highlights.join('\n'));
      clearFeedback();
    } finally {
      setCheckingLogin(false);
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setPasswordInput('');
    setLoginError('');
    setTeacherDraft(null);
    setPendingDelete(null);
    clearFeedback();
  };

  const handleClose = () => {
    setLoginError('');
    setPasswordInput('');
    setPendingDelete(null);
    clearFeedback();
    onClose();
  };

  // --- Confirmed Delete Handler ---
  const confirmDelete = () => {
    if (!pendingDelete) return;
    clearFeedback();
    const { kind, id, label } = pendingDelete;
    setPendingDelete(null);

    if (kind === 'teacher') {
      const next = teachers.filter((t) => t.id !== id);
      if (next.length === 0) {
        setErrorMsg('At least one teacher must remain in the faculty list.');
        return;
      }
      if (onSaveTeachers(next)) {
        setNotice(`Deleted teacher: ${label}.`);
      }
      return;
    }

    if (kind === 'gallery') {
      if (onSaveGallery(gallery.filter((g) => g.id !== id))) {
        setNotice(`Deleted gallery picture: ${label}.`);
      }
      return;
    }

    if (kind === 'application') {
      if (onSaveApplications(applications.filter((a) => a.id !== id))) {
        setNotice(`Deleted application: ${label}.`);
      }
    }
  };

  // --- Teacher Handlers ---
  const handleTeacherFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !teacherDraft) return;
    clearFeedback();
    setUploadingTeacherImg(true);
    try {
      const dataUrl = await compressImageFile(file, 850, 0.74);
      setTeacherDraft({ ...teacherDraft, photoUrl: dataUrl, isSlotEmpty: false });
      setNotice('Teacher photo loaded. Click "Save Teacher" to apply.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingTeacherImg(false);
      e.target.value = '';
    }
  };

  const handleSaveTeacher = (e: FormEvent) => {
    e.preventDefault();
    if (!teacherDraft) return;
    clearFeedback();

    const name = teacherDraft.name.trim();
    const subjectLabel = teacherDraft.subjectLabel.trim();
    if (name.length < LIMITS.TEACHER_NAME_MIN || subjectLabel.length < LIMITS.TEACHER_SUBJECT_MIN) {
      setErrorMsg('Please enter both teacher name and subject.');
      return;
    }
    if (teacherDraft.photoUrl && !isValidImageSrc(teacherDraft.photoUrl)) {
      setErrorMsg('Invalid image source. Please upload an image or use an HTTPS link.');
      return;
    }

    const cleaned: TeacherRecord = {
      ...teacherDraft,
      id: teacherDraft.id || slugifyId(name),
      name,
      subjectLabel,
      experience: teacherDraft.experience.trim() || `${subjectLabel} Faculty`,
      shortBio: teacherDraft.shortBio.trim() || `Dedicated ${subjectLabel} teacher.`,
      isSlotEmpty: !teacherDraft.photoUrl.trim(),
    };

    const exists = teachers.some((t) => t.id === cleaned.id);
    const next = exists
      ? teachers.map((t) => (t.id === cleaned.id ? cleaned : t))
      : [...teachers, cleaned];

    const ok = onSaveTeachers(next.sort((a, b) => a.sortOrder - b.sortOrder));
    if (!ok) {
      setErrorMsg('Browser storage is full. Try uploading a smaller photo or removing unused media.');
      return;
    }
    setTeacherDraft(null);
    setNotice(`Saved teacher profile: ${name}.`);
  };

  // --- Gallery Handlers ---
  const handleGalleryFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    clearFeedback();
    setUploadingGalleryImg(true);
    try {
      const dataUrl = await compressImageFile(file, 900, 0.74);
      setGalleryImgUrl(dataUrl);
      setNotice('Picture loaded. Click "Add to Gallery" to publish.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingGalleryImg(false);
      e.target.value = '';
    }
  };

  const handleAddGallery = (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const title = galleryTitle.trim();
    const img = galleryImgUrl.trim();
    if (!title) {
      setErrorMsg('Please enter a title for the gallery picture.');
      return;
    }
    if (!img || !isValidImageSrc(img)) {
      setErrorMsg('Please upload a picture or paste a valid image URL.');
      return;
    }
    const item: GalleryItem = {
      id: slugifyId(`gallery-${title}`),
      title,
      caption: galleryCaption.trim(),
      imageUrl: img,
      createdAt: new Date().toISOString(),
    };
    const ok = onSaveGallery([item, ...gallery]);
    if (!ok) {
      setErrorMsg('Browser storage is full. Delete old photos or use a smaller image.');
      return;
    }
    setGalleryTitle('');
    setGalleryCaption('');
    setGalleryImgUrl('');
    setNotice(`Added "${title}" to Gallery.`);
  };

  // --- Home Config Handler ---
  const handleSaveHome = (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const highlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const updated: HomeConfig = {
      ...homeDraft,
      academyName: homeDraft.academyName.trim() || homeConfig.academyName,
      shortName: homeDraft.shortName.trim() || homeConfig.shortName,
      tagline: homeDraft.tagline.trim(),
      admissionsHeadline: homeDraft.admissionsHeadline.trim(),
      admissionsSubtext: homeDraft.admissionsSubtext.trim(),
      classesRange: homeDraft.classesRange.trim(),
      sessionStartDate: homeDraft.sessionStartDate.trim(),
      sessionTime: homeDraft.sessionTime.trim(),
      contactPrimary: homeDraft.contactPrimary.trim(),
      contactSecondary: homeDraft.contactSecondary.trim(),
      whatsappInternational: homeDraft.whatsappInternational.replace(/\D/g, ''),
      address: homeDraft.address.trim(),
      facebookUrl: homeDraft.facebookUrl.trim(),
      highlights: highlights.length > 0 ? highlights : homeConfig.highlights,
    };
    if (onSaveHomeConfig(updated)) {
      setNotice('Home page information updated successfully.');
    } else {
      setErrorMsg('Could not save changes to browser storage.');
    }
  };

  // --- Applications Handlers ---
  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (filterClass !== 'ALL' && app.classLevel !== filterClass) return false;
      if (filterSubject !== 'ALL' && !app.subjects.includes(filterSubject)) return false;
      if (!q) return true;
      return (
        app.studentName.toLowerCase().includes(q) ||
        app.fatherName.toLowerCase().includes(q) ||
        app.whatsapp.toLowerCase().includes(q) ||
        app.address.toLowerCase().includes(q)
      );
    });
  }, [applications, searchQuery, filterClass, filterSubject]);

  const handleStatusChange = (id: string, status: ApplicationStatus) => {
    clearFeedback();
    const next = applications.map((a) => (a.id === id ? { ...a, status } : a));
    if (onSaveApplications(next)) setNotice(`Application status updated to ${status}.`);
  };

  const handleDownloadCsv = () => {
    const header = [
      'Date',
      'Student Name',
      'Father Name',
      'Class',
      'Subjects',
      'Phone / WhatsApp',
      'Address',
      'Message',
      'Status',
    ];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...filteredApps.map((app) =>
        [
          formatDate(app.createdAt),
          app.studentName,
          app.fatherName,
          app.classLevel,
          app.subjects.join('; '),
          app.whatsapp,
          app.address,
          app.message || '',
          app.status,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smart-brains-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // --- Password Change Handler ---
  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (newPass !== confirmPass) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }
    setChangingPass(true);
    try {
      const result = await updateAdminPassword(oldPass.trim(), newPass.trim());
      if (!result.ok) {
        setErrorMsg(result.error || 'Password update failed.');
        return;
      }
      setOldPass('');
      setNewPass('');
      setConfirmPass('');
      setNotice('Admin password updated successfully.');
    } finally {
      setChangingPass(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Dashboard"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-6xl bg-[#071127] border border-[#F5C542]/45 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 bg-[#0B1736] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#F5C542]/20 border border-[#F5C542]/50 text-[#F5C542] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-white truncate">
                Admin Dashboard
              </h2>
              <p className="text-xs text-slate-300 truncate">
                {authenticated
                  ? 'Manage teachers, gallery, home page text, applications & password'
                  : 'Authorized administrator login only'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 text-slate-200 hover:bg-white/10 text-xs font-medium whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close admin dashboard"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* LOGIN GATE */}
        {!authenticated ? (
          <form onSubmit={handleLogin} className="p-10 sm:p-14 text-center max-w-md mx-auto w-full">
            <div className="w-16 h-16 rounded-2xl bg-[#F5C542]/15 border border-[#F5C542]/45 text-[#F5C542] flex items-center justify-center mx-auto mb-5">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="font-display text-2xl font-bold italic text-[#FDE047] mb-2">
              Admin Login
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Enter the administrator password to access editing controls.
            </p>
            {loginError && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-rose-500/15 border border-rose-400/40 px-4 py-2.5 text-xs text-rose-100"
              >
                {loginError}
              </div>
            )}
            <input
              type="password"
              required
              autoFocus
              disabled={checkingLogin}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-xl bg-[#060E21] border border-white/20 px-4 py-3 text-white placeholder:text-slate-400 text-center tracking-widest focus:outline-none focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/25 mb-4 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={checkingLogin}
              className="btn-gold-glow w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold disabled:opacity-50 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {checkingLogin ? 'Verifying...' : 'Login to Dashboard'}
            </button>
          </form>
        ) : (
          <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b border-white/10 bg-[#09152E] shrink-0 overflow-x-auto">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/10">
                {(
                  [
                    { id: 'teachers', label: `Teachers (${teachers.length})`, icon: Users },
                    { id: 'gallery', label: `Gallery (${gallery.length})`, icon: ImageIcon },
                    { id: 'home', label: 'Home Page Text', icon: Home },
                    {
                      id: 'applications',
                      label: `Applications (${applications.length})`,
                      icon: FileText,
                    },
                    { id: 'password', label: 'Change Password', icon: KeyRound },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTab(id);
                      clearFeedback();
                      if (id === 'home') {
                        setHomeDraft(homeConfig);
                        setHighlightsText(homeConfig.highlights.join('\n'));
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      tab === id
                        ? 'bg-[#F5C542] text-[#060E21]'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {notice && (
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-2.5 text-sm text-emerald-100">
                  {notice}
                </div>
              )}
              {errorMsg && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-4 py-2.5 text-sm text-rose-100">
                  {errorMsg}
                </div>
              )}

              {/* TEACHERS TAB */}
              {tab === 'teachers' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-300">
                      Add new teachers, edit existing names/subjects, upload pictures, or delete
                      profiles.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        setTeacherDraft(createTeacherDraft(teachers.length + 1));
                      }}
                      className="btn-gold-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Teacher
                    </button>
                  </div>

                  {teacherDraft && (
                    <form
                      onSubmit={handleSaveTeacher}
                      className="rounded-xl bg-[#0D1C3D] border border-[#F5C542]/45 p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#FDE047]">
                          {teacherDraft.id ? `Edit Teacher: ${teacherDraft.name}` : 'Add New Teacher'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setTeacherDraft(null)}
                          className="text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Teacher Name *</label>
                          <input
                            type="text"
                            required
                            maxLength={LIMITS.TEACHER_NAME_MAX}
                            value={teacherDraft.name}
                            onChange={(e) =>
                              setTeacherDraft({ ...teacherDraft, name: e.target.value })
                            }
                            placeholder="e.g. Sir Sardar Ali"
                            className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Subject *</label>
                          <input
                            type="text"
                            required
                            maxLength={LIMITS.TEACHER_SUBJECT_MAX}
                            value={teacherDraft.subjectLabel}
                            onChange={(e) =>
                              setTeacherDraft({ ...teacherDraft, subjectLabel: e.target.value })
                            }
                            placeholder="e.g. PHYSICS"
                            className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Experience Label</label>
                          <input
                            type="text"
                            maxLength={LIMITS.TEACHER_EXP_MAX}
                            value={teacherDraft.experience}
                            onChange={(e) =>
                              setTeacherDraft({ ...teacherDraft, experience: e.target.value })
                            }
                            placeholder="e.g. 12 Years of Excellence"
                            className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Badge Color</label>
                          <select
                            value={teacherDraft.subjectColor}
                            onChange={(e) =>
                              setTeacherDraft({
                                ...teacherDraft,
                                subjectColor: e.target.value as SubjectBadgeColor,
                              })
                            }
                            className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                          >
                            {BADGE_COLORS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Picture Upload */}
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-slate-300 mb-1">
                            Upload Picture (or paste image URL)
                          </label>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/50 text-blue-100 text-xs font-semibold cursor-pointer whitespace-nowrap">
                              <Upload className="w-3.5 h-3.5" />
                              {uploadingTeacherImg ? 'Uploading...' : 'Upload Photo'}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => void handleTeacherFileUpload(e)}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              value={
                                teacherDraft.photoUrl.startsWith('data:')
                                  ? ''
                                  : teacherDraft.photoUrl
                              }
                              onChange={(e) =>
                                setTeacherDraft({ ...teacherDraft, photoUrl: e.target.value })
                              }
                              placeholder={
                                teacherDraft.photoUrl.startsWith('data:')
                                  ? 'Uploaded photo attached'
                                  : 'Or paste image URL (https://...)'
                              }
                              className="flex-1 min-w-[180px] rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                            />
                            {teacherDraft.photoUrl && (
                              <SafeImage
                                src={teacherDraft.photoUrl}
                                alt="Preview"
                                className="w-10 h-10 rounded-lg object-cover border border-white/25"
                              />
                            )}
                          </div>
                        </div>

                        <div className="sm:col-span-2 lg:col-span-3">
                          <label className="block text-xs text-slate-300 mb-1">Short Bio *</label>
                          <input
                            type="text"
                            required
                            maxLength={LIMITS.TEACHER_BIO_MAX}
                            value={teacherDraft.shortBio}
                            onChange={(e) =>
                              setTeacherDraft({ ...teacherDraft, shortBio: e.target.value })
                            }
                            placeholder="Brief tagline shown on the teacher card"
                            className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Classes Taught</label>
                          <input
                            type="text"
                            maxLength={LIMITS.TEACHER_CLASSES_MAX}
                            value={teacherDraft.classesTaught}
                            onChange={(e) =>
                              setTeacherDraft({ ...teacherDraft, classesTaught: e.target.value })
                            }
                            className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Display Order</label>
                          <input
                            type="number"
                            min={1}
                            max={1000}
                            value={teacherDraft.sortOrder}
                            onChange={(e) =>
                              setTeacherDraft({
                                ...teacherDraft,
                                sortOrder: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">
                            Message for Students
                          </label>
                          <input
                            type="text"
                            maxLength={LIMITS.TEACHER_DETAIL_MAX}
                            value={teacherDraft.videoMessage}
                            onChange={(e) =>
                              setTeacherDraft({ ...teacherDraft, videoMessage: e.target.value })
                            }
                            placeholder="Optional inspiring quote"
                            className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setTeacherDraft(null)}
                          className="px-4 py-2 rounded-lg border border-white/20 text-sm text-slate-200 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn-gold-glow px-5 py-2 rounded-lg text-sm font-bold cursor-pointer"
                        >
                          Save Teacher
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {teachers.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl bg-[#0A1633] border border-white/15 p-4 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-bold text-white truncate">{t.name}</p>
                            <p className="text-xs text-[#FDE047] truncate">
                              {t.subjectLabel} · {t.experience}
                            </p>
                          </div>
                          {t.photoUrl && isValidImageSrc(t.photoUrl) ? (
                            <SafeImage
                              src={t.photoUrl}
                              alt={t.name}
                              loading="lazy"
                              className="w-12 h-12 rounded-lg object-cover object-top border border-white/20 shrink-0"
                              fallback={
                                <div className="w-12 h-12 rounded-lg bg-slate-800 border border-white/15 text-[10px] text-slate-400 flex items-center justify-center shrink-0">
                                  No Img
                                </div>
                              }
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-slate-800 border border-white/15 text-[10px] text-slate-400 flex items-center justify-center shrink-0">
                              No Img
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 italic line-clamp-2">{t.shortBio}</p>
                        <div className="flex items-center gap-2 mt-auto pt-2 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => {
                              clearFeedback();
                              setTeacherDraft({ ...t });
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/25 hover:bg-blue-600/40 border border-blue-400/40 text-blue-100 text-xs font-medium cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit Teacher
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({ kind: 'teacher', id: t.id, label: t.name })
                            }
                            aria-label={`Delete ${t.name}`}
                            className="p-2 rounded-lg text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* GALLERY TAB */}
              {tab === 'gallery' && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleAddGallery}
                    className="rounded-xl bg-[#0D1C3D] border border-white/15 p-5 space-y-4"
                  >
                    <h3 className="font-display text-lg font-bold text-[#FDE047]">
                      Add Picture to Gallery
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Picture Title *</label>
                        <input
                          type="text"
                          required
                          value={galleryTitle}
                          onChange={(e) => setGalleryTitle(e.target.value)}
                          placeholder="e.g. Science Lab Activity"
                          className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Caption (Optional)</label>
                        <input
                          type="text"
                          value={galleryCaption}
                          onChange={(e) => setGalleryCaption(e.target.value)}
                          placeholder="Short description"
                          className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/50 text-blue-100 text-xs font-semibold cursor-pointer whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingGalleryImg ? 'Processing...' : 'Upload Picture'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => void handleGalleryFileUpload(e)}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={galleryImgUrl.startsWith('data:') ? '' : galleryImgUrl}
                        onChange={(e) => setGalleryImgUrl(e.target.value)}
                        placeholder={
                          galleryImgUrl.startsWith('data:')
                            ? 'Uploaded picture ready to save'
                            : 'Or paste image URL (https://...)'
                        }
                        className="flex-1 min-w-[200px] rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                      {galleryImgUrl && (
                        <SafeImage
                          src={galleryImgUrl}
                          alt="Gallery preview"
                          className="w-12 h-12 rounded-lg object-cover border border-white/25"
                        />
                      )}
                      <button
                        type="submit"
                        className="btn-gold-glow px-5 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        Add to Gallery
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {gallery.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl overflow-hidden bg-[#0A1633] border border-white/15 flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-[#060E21] overflow-hidden">
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="p-3.5 flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-white truncate">{item.title}</p>
                            {item.caption && (
                              <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">
                                {item.caption}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({ kind: 'gallery', id: item.id, label: item.title })
                            }
                            aria-label={`Delete ${item.title}`}
                            className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/20 shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* HOME PAGE TEXT TAB */}
              {tab === 'home' && (
                <form
                  onSubmit={handleSaveHome}
                  className="rounded-xl bg-[#0D1C3D] border border-white/15 p-5 sm:p-6 space-y-4"
                >
                  <h3 className="font-display text-lg font-bold text-[#FDE047]">
                    Edit Home Page Text &amp; Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Academy Full Name</label>
                      <input
                        type="text"
                        required
                        value={homeDraft.academyName}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, academyName: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Top Bar Brand Name</label>
                      <input
                        type="text"
                        required
                        value={homeDraft.shortName}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, shortName: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-slate-300 mb-1">Tagline</label>
                      <input
                        type="text"
                        required
                        value={homeDraft.tagline}
                        onChange={(e) => setHomeDraft({ ...homeDraft, tagline: e.target.value })}
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Admissions Headline
                      </label>
                      <input
                        type="text"
                        required
                        value={homeDraft.admissionsHeadline}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, admissionsHeadline: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Fresh Classes</label>
                      <input
                        type="text"
                        required
                        value={homeDraft.classesRange}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, classesRange: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        New Session Start Date
                      </label>
                      <input
                        type="text"
                        required
                        value={homeDraft.sessionStartDate}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, sessionStartDate: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Session Time</label>
                      <input
                        type="text"
                        required
                        value={homeDraft.sessionTime}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, sessionTime: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Primary Contact</label>
                      <input
                        type="text"
                        required
                        value={homeDraft.contactPrimary}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, contactPrimary: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Secondary Contact</label>
                      <input
                        type="text"
                        value={homeDraft.contactSecondary}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, contactSecondary: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        WhatsApp Number (Country Code)
                      </label>
                      <input
                        type="text"
                        required
                        value={homeDraft.whatsappInternational}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, whatsappInternational: e.target.value })
                        }
                        placeholder="923402849798"
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Facebook Page URL</label>
                      <input
                        type="url"
                        value={homeDraft.facebookUrl}
                        onChange={(e) =>
                          setHomeDraft({ ...homeDraft, facebookUrl: e.target.value })
                        }
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-slate-300 mb-1">Academy Address</label>
                      <input
                        type="text"
                        required
                        value={homeDraft.address}
                        onChange={(e) => setHomeDraft({ ...homeDraft, address: e.target.value })}
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-slate-300 mb-1">
                        Key Features / Highlights (one per line)
                      </label>
                      <textarea
                        rows={5}
                        value={highlightsText}
                        onChange={(e) => setHighlightsText(e.target.value)}
                        className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="btn-gold-glow px-6 py-2.5 rounded-lg text-sm font-bold cursor-pointer"
                    >
                      Save Home Page Changes
                    </button>
                  </div>
                </form>
              )}

              {/* APPLICATIONS TAB */}
              {tab === 'applications' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1 min-w-[260px]">
                      <div className="sm:col-span-6 relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search student, father, phone, or address..."
                          className="w-full rounded-xl bg-[#0B1736] border border-white/15 pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-400"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <select
                          value={filterClass}
                          onChange={(e) => setFilterClass(e.target.value)}
                          className="w-full rounded-xl bg-[#0B1736] border border-white/15 px-3 py-2 text-sm text-white"
                        >
                          <option value="ALL">All Classes</option>
                          {CLASS_OPTIONS.map((cls) => (
                            <option key={cls} value={cls}>
                              {cls}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <select
                          value={filterSubject}
                          onChange={(e) => setFilterSubject(e.target.value)}
                          className="w-full rounded-xl bg-[#0B1736] border border-white/15 px-3 py-2 text-sm text-white"
                        >
                          <option value="ALL">All Subjects</option>
                          {subjects.map((sub) => (
                            <option key={sub.id} value={sub.name}>
                              {sub.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadCsv}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download CSV Report
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/15 overflow-x-auto bg-[#0A1633]">
                    {filteredApps.length === 0 ? (
                      <div className="p-10 text-center text-slate-400 text-sm">
                        No applications saved yet.
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse min-w-[880px]">
                        <thead>
                          <tr className="border-b border-white/10 text-xs font-semibold text-slate-300 bg-white/[0.03]">
                            <th className="py-3 px-4">Date</th>
                            <th className="py-3 px-4">Student Name</th>
                            <th className="py-3 px-4">Father Name</th>
                            <th className="py-3 px-4">Class</th>
                            <th className="py-3 px-4">Subjects</th>
                            <th className="py-3 px-4">WhatsApp</th>
                            <th className="py-3 px-4">Address</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Delete</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-sm">
                          {filteredApps.map((app) => (
                            <tr key={app.id} className="hover:bg-white/[0.03]">
                              <td className="py-3 px-4 text-xs text-slate-300 whitespace-nowrap font-mono-tabular">
                                {formatDate(app.createdAt)}
                              </td>
                              <td className="py-3 px-4 font-semibold text-white">
                                {app.studentName}
                              </td>
                              <td className="py-3 px-4 text-slate-200">{app.fatherName}</td>
                              <td className="py-3 px-4 text-[#FDE047] whitespace-nowrap">
                                {app.classLevel}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-200 max-w-[180px]">
                                {app.subjects.join(', ')}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <a
                                  href={buildWhatsAppNumberUrl(
                                    app.whatsapp,
                                    `Hello ${app.studentName}, regarding your admission at ${homeConfig.academyName}.`
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-mono-tabular text-xs font-medium"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  {app.whatsapp}
                                </a>
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-300 max-w-[180px] truncate">
                                {app.address}
                              </td>
                              <td className="py-3 px-4">
                                <select
                                  value={app.status}
                                  onChange={(e) =>
                                    handleStatusChange(app.id, e.target.value as ApplicationStatus)
                                  }
                                  className="rounded-lg bg-[#060E21] border border-white/20 px-2.5 py-1.5 text-xs text-white"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Contacted">Contacted</option>
                                  <option value="Admitted">Admitted</option>
                                </select>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDelete({
                                      kind: 'application',
                                      id: app.id,
                                      label: app.studentName,
                                    })
                                  }
                                  aria-label={`Delete ${app.studentName}`}
                                  className="p-2 rounded-lg text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* CHANGE PASSWORD TAB */}
              {tab === 'password' && (
                <form
                  onSubmit={handleChangePassword}
                  className="max-w-md mx-auto rounded-xl bg-[#0D1C3D] border border-[#F5C542]/40 p-6 space-y-4"
                >
                  <div className="flex items-center gap-2 text-[#FDE047]">
                    <KeyRound className="w-5 h-5" />
                    <h3 className="font-display text-xl font-bold">Change Admin Password</h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Enter your current password to set a new password saved in this browser.
                  </p>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Current Password *</label>
                    <input
                      type="password"
                      required
                      value={oldPass}
                      onChange={(e) => setOldPass(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">New Password *</label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="Minimum 4 characters"
                      className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full rounded-lg bg-[#060E21] border border-white/20 px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={changingPass}
                    className="btn-gold-glow w-full py-2.5 rounded-lg text-sm font-bold disabled:opacity-60 cursor-pointer"
                  >
                    {changingPass ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Delete Confirmation Overlay ("Are You Sure? Yes / No") */}
        {pendingDelete && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm deletion"
          >
            <div className="w-full max-w-sm rounded-2xl bg-[#0D1A3B] border border-rose-400/50 p-6 text-center shadow-2xl space-y-4">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-display text-xl font-bold text-white">Are You Sure?</h4>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                  Do you want to permanently delete{' '}
                  <span className="font-semibold text-white">{pendingDelete.label}</span>?
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="px-6 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="px-6 py-2.5 rounded-lg border border-white/25 text-slate-100 hover:bg-white/10 text-sm font-semibold cursor-pointer"
                >
                  No
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
