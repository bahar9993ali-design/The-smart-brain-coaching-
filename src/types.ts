export type SubjectBadgeColor = 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'cyan';
export type SubjectAccentColor = 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'cyan' | 'indigo' | 'gold';
export type SubjectIconKey =
  | 'atom'
  | 'flask'
  | 'dna'
  | 'calculator'
  | 'book'
  | 'feather'
  | 'compass'
  | 'cpu'
  | 'landmark';

export type ClassLevel =
  | 'Class 6th'
  | 'Class 7th'
  | 'Class 8th'
  | 'Class 9th'
  | 'Class 10th'
  | '1st Year (F.Sc)'
  | '2nd Year (F.Sc)'
  | 'MDCAT'
  | 'ETEA'
  | 'English Language';

export type ApplicationStatus = 'Pending' | 'Contacted' | 'Admitted';

export interface TeacherRecord {
  id: string;
  name: string;
  subjectLabel: string;
  subjectColor: SubjectBadgeColor;
  experience: string;
  shortBio: string;
  photoUrl: string;
  isSlotEmpty: boolean;
  experienceDetails: string;
  teachingStyle: string;
  classesTaught: string;
  studentResults: string;
  videoMessage: string;
  sortOrder: number;
}

export interface SubjectRecord {
  id: string;
  name: string;
  description: string;
  iconKey: SubjectIconKey;
  accentColor: SubjectAccentColor;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  caption: string;
  createdAt: string;
}

export interface HomeConfig {
  academyName: string;
  shortName: string;
  tagline: string;
  admissionsHeadline: string;
  admissionsSubtext: string;
  classesRange: string;
  sessionStartDate: string;
  sessionTime: string;
  highlights: string[];
  contactPrimary: string;
  contactSecondary: string;
  whatsappInternational: string;
  address: string;
  facebookUrl: string;
}

export interface ApplicationRecord {
  id: string;
  studentName: string;
  fatherName: string;
  whatsapp: string;
  classLevel: ClassLevel;
  subjects: string[];
  address: string;
  message: string;
  status: ApplicationStatus;
  createdAt: string;
}

export const LIMITS = {
  TEACHER_NAME_MIN: 2,
  TEACHER_NAME_MAX: 100,
  TEACHER_SUBJECT_MIN: 2,
  TEACHER_SUBJECT_MAX: 80,
  TEACHER_EXP_MIN: 2,
  TEACHER_EXP_MAX: 80,
  TEACHER_BIO_MIN: 2,
  TEACHER_BIO_MAX: 260,
  TEACHER_DETAIL_MAX: 800,
  TEACHER_CLASSES_MAX: 300,
  SUBJECT_NAME_MIN: 2,
  SUBJECT_NAME_MAX: 80,
  SUBJECT_DESC_MIN: 2,
  SUBJECT_DESC_MAX: 240,
  APP_NAME_MIN: 2,
  APP_NAME_MAX: 100,
  APP_PHONE_MIN: 10,
  APP_PHONE_MAX: 20,
  APP_ADDRESS_MIN: 3,
  APP_ADDRESS_MAX: 300,
  APP_MESSAGE_MAX: 800,
  APP_SUBJECTS_MIN: 1,
  APP_SUBJECTS_MAX: 15,
} as const;

export const PHONE_REGEX = /^[0-9+\-\s]{10,20}$/;
