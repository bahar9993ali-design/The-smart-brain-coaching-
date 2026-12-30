import type {
  ClassLevel,
  GalleryItem,
  HomeConfig,
  SubjectRecord,
  TeacherRecord,
} from '../types';

export const DEFAULT_HOME_CONFIG: HomeConfig = {
  academyName: 'The Smart Brains Coaching Academy Alpurai',
  shortName: 'The Smart Brains',
  tagline: 'A New Beginning With Smart Brains! Learn, Grow, Succeed!',
  admissionsHeadline: 'Admissions Open For New Session',
  admissionsSubtext: 'Reserve your seat today for fresh classes from Class 6th to F.Sc.',
  classesRange: 'Class 6th To F.Sc',
  sessionStartDate: '16 December 2026',
  sessionTime: '9:30 AM',
  highlights: [
    'SLOs Based Teaching',
    'English Language Course Writing + Grammar',
    'Separate Grammar Classes',
    'Weekly Test And Regular Review',
    'Experienced Teachers',
    'Hostel Facility Available',
  ],
  contactPrimary: '0340-2849798',
  contactSecondary: '0340-0244053',
  whatsappInternational: '923402849798',
  address: 'College Road, Alpurai, Above Excise Police Station',
  facebookUrl:
    'https://www.facebook.com/search/top?q=The%20Smart%20Brains%20Coaching%20Academy%20Alpurai',
};

export const CLASS_OPTIONS: ClassLevel[] = [
  'Class 6th',
  'Class 7th',
  'Class 8th',
  'Class 9th',
  'Class 10th',
  '1st Year (F.Sc)',
  '2nd Year (F.Sc)',
  'MDCAT',
  'ETEA',
  'English Language',
];

export const DEFAULT_TEACHERS: TeacherRecord[] = [
  {
    id: 'sir-sardar-ali',
    name: 'Sir Sardar Ali',
    subjectLabel: 'PHYSICS',
    subjectColor: 'blue',
    experience: 'Physics Faculty',
    shortBio: 'Making Physics Simple, Interesting and Easy to Learn.',
    photoUrl: '/assets/aistudio/1798219004913_46f04360.jpg',
    isSlotEmpty: false,
    experienceDetails:
      'Dedicated Physics educator focused on conceptual clarity, core laws, and real-world applications for secondary and intermediate students.',
    teachingStyle:
      'Step-by-step derivations, visual demonstrations, and targeted numerical problem-solving without rote memorization.',
    classesTaught: 'Class 9th, Class 10th, 1st Year & 2nd Year (F.Sc)',
    studentResults:
      'Strong board examination performance and deep conceptual foundations in mechanics, electricity, and modern physics.',
    videoMessage:
      'Physics becomes enjoyable the moment you understand why a formula works. Join us to learn smartly and achieve better results.',
    sortOrder: 1,
  },
  {
    id: 'sir-amjad-ali',
    name: 'Sir Amjad Ali',
    subjectLabel: 'CHEMISTRY',
    subjectColor: 'emerald',
    experience: '12 Years of Excellence',
    shortBio: 'Excellence Begins With Exceptional Teachers — Chemistry Specialist.',
    photoUrl: '/assets/aistudio/1798218925056_ab0deee0.jpg',
    isSlotEmpty: false,
    experienceDetails:
      'SST Bio / Chem with 12 years of teaching excellence in Chemistry, organic mechanisms, inorganic chemistry, and laboratory fundamentals.',
    teachingStyle:
      'Structured periodic trends, reaction mapping, and regular weekly assessments so every formula stays crystal clear.',
    classesTaught: 'Class 9th, Class 10th, 1st Year & 2nd Year (F.Sc)',
    studentResults:
      'Consistent high-achieving students across board examinations and pre-medical entry test preparation.',
    videoMessage:
      'Chemistry is not difficult when you follow logical patterns. We build strong foundations for lasting academic success.',
    sortOrder: 2,
  },
  {
    id: 'sir-rafi-ullah',
    name: 'Sir Rafi Ullah (SST)',
    subjectLabel: 'BIOLOGY',
    subjectColor: 'cyan',
    experience: '17 Years of Excellence',
    shortBio: 'Jack of All Trades and Biology Expert — 17 Years of Teaching Excellence.',
    photoUrl: '/assets/aistudio/1798218972053_9869e6d8.jpg',
    isSlotEmpty: false,
    experienceDetails:
      'Senior SST educator with 17 years of proven excellence in Biology, human physiology, genetics, and SLOs-based exam strategy.',
    teachingStyle:
      'Labeled diagrams, concise flowcharts, conceptual comparisons, and continuous MCQ drills aligned with modern board patterns.',
    classesTaught: 'Class 9th, Class 10th, 1st Year, 2nd Year (F.Sc) & MDCAT',
    studentResults:
      'Decades of top Biology scorers and successful medical college entrants from Alpurai and Shangla.',
    videoMessage:
      'Master Biology through clear diagrams, curious questioning, and consistent weekly review tests.',
    sortOrder: 3,
  },
  {
    id: 'sir-m-wajid',
    name: 'Sir M. Wajid',
    subjectLabel: 'MATHEMATICS',
    subjectColor: 'amber',
    experience: '11 Years of Excellence',
    shortBio: 'Certified Teacher (CT) — Making Maths Simple, Interesting and Easy to Learn.',
    photoUrl: '/assets/aistudio/1798218940741_d26283e6.jpg',
    isSlotEmpty: false,
    experienceDetails:
      'Certified Teacher (CT) with 11 years of experience building strong analytical and problem-solving skills in Mathematics.',
    teachingStyle:
      'Clear step-by-step solutions from fundamentals to exam-level problems, turning math anxiety into genuine confidence.',
    classesTaught: 'Class 6th to Class 10th, 1st Year & 2nd Year (F.Sc)',
    studentResults:
      'Remarkable improvement in student scores and top marks in board Mathematics papers year after year.',
    videoMessage:
      'Every complex Mathematics problem is just a series of simple steps. Practice daily with the right method and watch your confidence grow.',
    sortOrder: 4,
  },
  {
    id: 'sir-khiyal-zada',
    name: 'Sir Khiyal Zada',
    subjectLabel: 'ENGLISH LANGUAGE',
    subjectColor: 'purple',
    experience: '10 Years of Excellence',
    shortBio: "Don't Just Learn English, Live English! Speak More, Hesitate Less!",
    photoUrl: '/assets/aistudio/1798218952096_62537f7d.jpg',
    isSlotEmpty: false,
    experienceDetails:
      'English Language Expert with 10 years of teaching excellence in spoken fluency, grammar mastery, academic writing, and confidence building.',
    teachingStyle:
      'Everyday dialogues, practical speaking activities, separate grammar classes, and real-world communication drills.',
    classesTaught: 'Class 6th to F.Sc & Spoken English Language Course',
    studentResults:
      'Hundreds of fluent speakers and consistent top board performers in English comprehension and writing.',
    videoMessage:
      'English is not just a subject; it is a life skill. Turn English into your everyday habit and speak without hesitation.',
    sortOrder: 5,
  },
  {
    id: 'sir-fayaz-ali',
    name: 'Sir Fayaz Ali',
    subjectLabel: 'PHYSICS',
    subjectColor: 'rose',
    experience: 'Physics Faculty',
    shortBio: 'Making Physics Simple, Interesting and Easy to Learn.',
    photoUrl: '/assets/aistudio/1798218991345_14492a73.jpg',
    isSlotEmpty: false,
    experienceDetails:
      'Dedicated Physics instructor guiding students through SLOs-based concepts, board paper techniques, and numerical problem solving.',
    teachingStyle:
      'Interactive classroom discussions, conceptual clarity, and focused exam practice for stronger results.',
    classesTaught: 'Class 9th, Class 10th, 1st Year & 2nd Year (F.Sc)',
    studentResults:
      'Helping students build solid Physics understanding and achieve higher marks in every term exam.',
    videoMessage:
      'With conceptual learning and consistent practice, every student can master Physics and build a brighter future.',
    sortOrder: 6,
  },
];

export const DEFAULT_SUBJECTS: SubjectRecord[] = [
  {
    id: 'physics',
    name: 'Physics',
    description: 'Conceptual learning without rote memorization — simple, clear, and practical.',
    iconKey: 'atom',
    accentColor: 'purple',
    sortOrder: 1,
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    description: 'Understand reactions, equations, and periodic trends with ease.',
    iconKey: 'flask',
    accentColor: 'emerald',
    sortOrder: 2,
  },
  {
    id: 'biology',
    name: 'Biology',
    description: 'Master life sciences with labeled diagrams and SLOs-based MCQs.',
    iconKey: 'dna',
    accentColor: 'cyan',
    sortOrder: 3,
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    description: 'Step-by-step problem solving that builds accuracy and confidence.',
    iconKey: 'calculator',
    accentColor: 'amber',
    sortOrder: 4,
  },
  {
    id: 'english',
    name: 'English Language',
    description: 'Writing, separate grammar classes, and fluent spoken English.',
    iconKey: 'book',
    accentColor: 'blue',
    sortOrder: 5,
  },
  {
    id: 'urdu',
    name: 'Urdu',
    description: 'Strong grammar, essay writing, and high-scoring presentation skills.',
    iconKey: 'feather',
    accentColor: 'rose',
    sortOrder: 6,
  },
  {
    id: 'islamiat',
    name: 'Islamiat',
    description: 'Clear comprehension, authentic references, and exam excellence.',
    iconKey: 'compass',
    accentColor: 'gold',
    sortOrder: 7,
  },
  {
    id: 'computer-science',
    name: 'Computer Science',
    description: 'Logic building, fundamentals, and practical computing concepts.',
    iconKey: 'cpu',
    accentColor: 'indigo',
    sortOrder: 8,
  },
  {
    id: 'pak-studies',
    name: 'Pakistan Studies',
    description: 'Structured history, geography, and analytical board preparation.',
    iconKey: 'landmark',
    accentColor: 'emerald',
    sortOrder: 9,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gallery-sardar-ali',
    title: 'Sir Sardar Ali — Physics',
    imageUrl: '/assets/aistudio/1798219004913_46f04360.jpg',
    caption: 'Faculty Spotlight: Making Physics simple, interesting, and easy to learn.',
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'gallery-amjad-ali',
    title: 'Sir Amjad Ali — Chemistry',
    imageUrl: '/assets/aistudio/1798218925056_ab0deee0.jpg',
    caption: 'Faculty Spotlight: 12 years of excellence in Chemistry and Biology.',
    createdAt: '2026-12-02T09:00:00.000Z',
  },
  {
    id: 'gallery-rafi-ullah',
    title: 'Sir Rafi Ullah (SST) — Biology',
    imageUrl: '/assets/aistudio/1798218972053_9869e6d8.jpg',
    caption: 'Faculty Spotlight: 17 years of teaching excellence in Biology.',
    createdAt: '2026-12-03T09:00:00.000Z',
  },
  {
    id: 'gallery-m-wajid',
    title: 'Sir M. Wajid — Mathematics',
    imageUrl: '/assets/aistudio/1798218940741_d26283e6.jpg',
    caption: 'Faculty Spotlight: Certified Teacher (CT), 11 years of excellence.',
    createdAt: '2026-12-04T09:00:00.000Z',
  },
  {
    id: 'gallery-khiyal-zada',
    title: 'Sir Khiyal Zada — English Language',
    imageUrl: '/assets/aistudio/1798218952096_62537f7d.jpg',
    caption: "Faculty Spotlight: Don't Just Learn English, Live English!",
    createdAt: '2026-12-05T09:00:00.000Z',
  },
  {
    id: 'gallery-fayaz-ali',
    title: 'Sir Fayaz Ali — Physics',
    imageUrl: '/assets/aistudio/1798218991345_14492a73.jpg',
    caption: 'Faculty Spotlight: Conceptual learning and better results in Physics.',
    createdAt: '2026-12-06T09:00:00.000Z',
  },
];

export function isValidImageSrc(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildWhatsAppNumberUrl(rawPhone: string, prefillText?: string): string {
  let digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = `92${digits.slice(1)}`;
  } else if (digits.length === 10 && digits.startsWith('3')) {
    digits = `92${digits}`;
  }
  const base = `https://wa.me/${digits || DEFAULT_HOME_CONFIG.whatsappInternational}`;
  return prefillText ? `${base}?text=${encodeURIComponent(prefillText)}` : base;
}

export function slugifyId(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'item'}-${suffix}`;
}

export function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}
