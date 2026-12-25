import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { buildWhatsAppNumberUrl, CLASS_OPTIONS, slugifyId } from '../data/defaults';
import {
  LIMITS,
  PHONE_REGEX,
  type ApplicationRecord,
  type ClassLevel,
  type HomeConfig,
  type SubjectRecord,
} from '../types';

interface AdmissionFormProps {
  subjects: SubjectRecord[];
  homeConfig: HomeConfig;
  onSubmitApplication: (record: ApplicationRecord) => boolean;
}

export function AdmissionForm({
  subjects,
  homeConfig,
  onSubmitApplication,
}: AdmissionFormProps) {
  const [studentName, setStudentName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [classLevel, setClassLevel] = useState<ClassLevel>('Class 10th');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedWhatsappUrl, setSubmittedWhatsappUrl] = useState<string | null>(null);
  const [submittedStudentName, setSubmittedStudentName] = useState('');

  const toggleSubject = (subjectName: string) => {
    setSelectedSubjects((prev) => {
      if (prev.includes(subjectName)) {
        return prev.filter((item) => item !== subjectName);
      }
      if (prev.length >= LIMITS.APP_SUBJECTS_MAX) {
        return prev;
      }
      return [...prev, subjectName];
    });
  };

  const resetForm = () => {
    setStudentName('');
    setFatherName('');
    setWhatsapp('');
    setClassLevel('Class 10th');
    setSelectedSubjects([]);
    setAddress('');
    setMessage('');
    setError('');
    setSubmittedWhatsappUrl(null);
    setSubmittedStudentName('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanStudent = studentName.trim();
    const cleanFather = fatherName.trim();
    const cleanPhone = whatsapp.trim();
    const cleanAddress = address.trim();
    const cleanMessage = message.trim();

    if (cleanStudent.length < LIMITS.APP_NAME_MIN || cleanStudent.length > LIMITS.APP_NAME_MAX) {
      setError('Please enter student full name (2 to 100 characters).');
      return;
    }
    if (cleanFather.length < LIMITS.APP_NAME_MIN || cleanFather.length > LIMITS.APP_NAME_MAX) {
      setError('Please enter father name (2 to 100 characters).');
      return;
    }
    if (!PHONE_REGEX.test(cleanPhone)) {
      setError('Please enter a valid phone or WhatsApp number (e.g. 0340-2849798).');
      return;
    }
    if (selectedSubjects.length < LIMITS.APP_SUBJECTS_MIN) {
      setError('Please select at least one subject.');
      return;
    }
    if (cleanAddress.length < LIMITS.APP_ADDRESS_MIN || cleanAddress.length > LIMITS.APP_ADDRESS_MAX) {
      setError('Please enter your complete address.');
      return;
    }
    if (cleanMessage.length > LIMITS.APP_MESSAGE_MAX) {
      setError('Message must be under 800 characters.');
      return;
    }

    const record: ApplicationRecord = {
      id: slugifyId(`app-${cleanStudent}`),
      studentName: cleanStudent,
      fatherName: cleanFather,
      whatsapp: cleanPhone,
      classLevel,
      subjects: selectedSubjects.slice(0, LIMITS.APP_SUBJECTS_MAX),
      address: cleanAddress,
      message: cleanMessage,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const saved = onSubmitApplication(record);
    if (!saved) {
      setError('Could not save your application in browser storage. Please contact us via WhatsApp.');
      return;
    }

    const waText = [
      `*New Admission Application*`,
      `*Academy:* ${homeConfig.academyName}`,
      `*Student Name:* ${cleanStudent}`,
      `*Father Name:* ${cleanFather}`,
      `*Phone / WhatsApp:* ${cleanPhone}`,
      `*Class:* ${classLevel}`,
      `*Subjects:* ${selectedSubjects.join(', ')}`,
      `*Address:* ${cleanAddress}`,
      cleanMessage ? `*Message:* ${cleanMessage}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setSubmittedStudentName(cleanStudent);
    setSubmittedWhatsappUrl(buildWhatsAppNumberUrl(homeConfig.whatsappInternational, waText));
  };

  if (submittedWhatsappUrl) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-[#0A1736]/90 border border-emerald-400/50 p-8 sm:p-10 text-center shadow-2xl backdrop-blur-md">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h3 className="font-display text-3xl sm:text-4xl font-bold italic text-[#FDE047] mb-3">
          Application Submitted Successfully!
        </h3>
        <p className="text-slate-200 leading-relaxed mb-6">
          Thank you, <span className="font-semibold text-white">{submittedStudentName}</span>! Your
          admission application has been saved. Click below to send your pre-filled application
          directly on WhatsApp.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href={submittedWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp-glow w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-bold whitespace-nowrap"
          >
            <MessageCircle className="w-5 h-5" />
            Send on WhatsApp ({homeConfig.contactPrimary})
          </a>
          <button
            type="button"
            onClick={resetForm}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-white/25 text-slate-100 hover:bg-white/10 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            Submit Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto rounded-2xl bg-[#0A1736]/85 border border-[#F5C542]/40 p-6 sm:p-10 shadow-2xl backdrop-blur-md space-y-6"
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-500/15 border border-rose-400/50 px-4 py-3 text-sm text-rose-100"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="studentName" className="block text-sm font-semibold text-slate-100 mb-2">
            Student Full Name <span className="text-[#F5C542]">*</span>
          </label>
          <input
            id="studentName"
            type="text"
            required
            maxLength={LIMITS.APP_NAME_MAX}
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g. Muhammad Ali"
            className="w-full rounded-xl bg-[#060E21]/90 border border-white/20 px-4 py-3 text-white placeholder:text-slate-400 focus:outline-none focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/25 transition-colors"
          />
        </div>

        <div>
          <label htmlFor="fatherName" className="block text-sm font-semibold text-slate-100 mb-2">
            Father Name <span className="text-[#F5C542]">*</span>
          </label>
          <input
            id="fatherName"
            type="text"
            required
            maxLength={LIMITS.APP_NAME_MAX}
            value={fatherName}
            onChange={(e) => setFatherName(e.target.value)}
            placeholder="e.g. Fazal Rahman"
            className="w-full rounded-xl bg-[#060E21]/90 border border-white/20 px-4 py-3 text-white placeholder:text-slate-400 focus:outline-none focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/25 transition-colors"
          />
        </div>

        <div>
          <label htmlFor="whatsapp" className="block text-sm font-semibold text-slate-100 mb-2">
            Student Phone / WhatsApp <span className="text-[#F5C542]">*</span>
          </label>
          <input
            id="whatsapp"
            type="tel"
            required
            maxLength={LIMITS.APP_PHONE_MAX}
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className="w-full rounded-xl bg-[#060E21]/90 border border-white/20 px-4 py-3 text-white placeholder:text-slate-400 font-mono-tabular focus:outline-none focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/25 transition-colors"
          />
        </div>

        <div>
          <label htmlFor="classLevel" className="block text-sm font-semibold text-slate-100 mb-2">
            Class <span className="text-[#F5C542]">*</span>
          </label>
          <select
            id="classLevel"
            required
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
            className="w-full rounded-xl bg-[#060E21]/90 border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/25 transition-colors"
          >
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls} value={cls} className="bg-[#0B1736] text-white">
                {cls}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Multi-checkbox subjects */}
      <div>
        <span className="block text-sm font-semibold text-slate-100 mb-2.5">
          Select Subjects <span className="text-[#F5C542]">*</span>{' '}
          <span className="text-xs font-normal text-slate-300 italic">
            (Select one or more subjects)
          </span>
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {subjects.map((subject) => {
            const checked = selectedSubjects.includes(subject.name);
            return (
              <label
                key={subject.id}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${
                  checked
                    ? 'bg-[#F5C542]/20 border-[#F5C542] text-[#FFE082]'
                    : 'bg-[#060E21]/70 border-white/15 text-slate-200 hover:border-white/35'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSubject(subject.name)}
                  className="accent-[#F5C542] w-4 h-4 shrink-0"
                />
                <span className="truncate">{subject.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="address" className="block text-sm font-semibold text-slate-100 mb-2">
          Address <span className="text-[#F5C542]">*</span>
        </label>
        <input
          id="address"
          type="text"
          required
          maxLength={LIMITS.APP_ADDRESS_MAX}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="e.g. College Road, Alpurai, Shangla"
          className="w-full rounded-xl bg-[#060E21]/90 border border-white/20 px-4 py-3 text-white placeholder:text-slate-400 focus:outline-none focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/25 transition-colors"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-semibold text-slate-100 mb-2">
          Message <span className="text-slate-400 font-normal">(Optional)</span>
        </label>
        <textarea
          id="message"
          rows={3}
          maxLength={LIMITS.APP_MESSAGE_MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Any question about classes, timing, or hostel facility..."
          className="w-full rounded-xl bg-[#060E21]/90 border border-white/20 px-4 py-3 text-white placeholder:text-slate-400 focus:outline-none focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/25 transition-colors resize-y"
        />
      </div>

      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-slate-300 italic">
          A pre-filled WhatsApp confirmation message will open right after submission.
        </p>
        <button
          type="submit"
          className="btn-gold-glow w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Submit Application
        </button>
      </div>
    </form>
  );
}
