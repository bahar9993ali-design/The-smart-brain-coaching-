import {
  DEFAULT_GALLERY,
  DEFAULT_HOME_CONFIG,
  DEFAULT_SUBJECTS,
  DEFAULT_TEACHERS,
} from '../data/defaults';
import type {
  ApplicationRecord,
  GalleryItem,
  HomeConfig,
  SubjectRecord,
  TeacherRecord,
} from '../types';

const KEYS = {
  teachers: 'tsb_teachers_v2',
  subjects: 'tsb_subjects_v2',
  gallery: 'tsb_gallery_v2',
  homeConfig: 'tsb_home_config_v2',
  applications: 'tsb_applications_v2',
  adminPassHash: 'tsb_admin_pass_hash_v2',
  legacyLockout: 'tsb_admin_lockout_v2',
} as const;

const HASH_SALT = 'tsb-alpurai-v1:';
const FALLBACK_PASS_HASH = '554bb02c19f3e985211e77c2e45790f52861db80a3e552ae04ca97dd411a7ac4';

function readJson<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error('localStorage save failed (storage may be full):', err);
    return false;
  }
}

// Clear any legacy lockout entry saved in earlier versions
export function clearLegacyLockout(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(KEYS.legacyLockout);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadTeachers(): TeacherRecord[] {
  const saved = readJson<TeacherRecord[] | null>(KEYS.teachers, null);
  return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_TEACHERS;
}

export function saveTeachers(items: TeacherRecord[]): boolean {
  return writeJson(KEYS.teachers, items);
}

export function loadSubjects(): SubjectRecord[] {
  const saved = readJson<SubjectRecord[] | null>(KEYS.subjects, null);
  return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_SUBJECTS;
}

export function loadGallery(): GalleryItem[] {
  const saved = readJson<GalleryItem[] | null>(KEYS.gallery, null);
  return Array.isArray(saved) ? saved : DEFAULT_GALLERY;
}

export function saveGallery(items: GalleryItem[]): boolean {
  return writeJson(KEYS.gallery, items);
}

export function loadHomeConfig(): HomeConfig {
  const saved = readJson<Partial<HomeConfig> | null>(KEYS.homeConfig, null);
  if (!saved) return DEFAULT_HOME_CONFIG;
  const upgradeName = (value?: string): string | undefined =>
    typeof value === 'string' ? value.replace(/The Smart Brain(?!s)\b/g, 'The Smart Brains') : value;
  const upgradeFacebookUrl = (value?: string): string | undefined =>
    typeof value === 'string'
      ? value
          .replace(/The%20Smart%20Brain(?!s)(?=%20|$)/g, 'The%20Smart%20Brains')
          .replace(/The Smart Brain(?!s)\b/g, 'The Smart Brains')
      : value;
  return {
    ...DEFAULT_HOME_CONFIG,
    ...saved,
    academyName: upgradeName(saved.academyName) ?? DEFAULT_HOME_CONFIG.academyName,
    shortName: upgradeName(saved.shortName) ?? DEFAULT_HOME_CONFIG.shortName,
    facebookUrl: upgradeFacebookUrl(saved.facebookUrl) ?? DEFAULT_HOME_CONFIG.facebookUrl,
    highlights:
      Array.isArray(saved.highlights) && saved.highlights.length > 0
        ? saved.highlights
        : DEFAULT_HOME_CONFIG.highlights,
  };
}

export function saveHomeConfig(config: HomeConfig): boolean {
  return writeJson(KEYS.homeConfig, config);
}

export function loadApplications(): ApplicationRecord[] {
  const saved = readJson<ApplicationRecord[] | null>(KEYS.applications, null);
  return Array.isArray(saved) ? saved : [];
}

export function saveApplications(items: ApplicationRecord[]): boolean {
  return writeJson(KEYS.applications, items);
}

export async function hashPassword(plain: string): Promise<string> {
  const input = `${HASH_SALT}${plain}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return `fb-${(h1 >>> 0).toString(16)}-${(h2 >>> 0).toString(16)}`;
}

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  const cleanCandidate = candidate.trim();
  if (!cleanCandidate) return false;

  let storedHash = '';
  try {
    storedHash = window.localStorage.getItem(KEYS.adminPassHash) || '';
  } catch {
    storedHash = '';
  }

  const candidateHash = await hashPassword(cleanCandidate);

  if (storedHash) {
    return candidateHash === storedHash;
  }

  const envPassword = String(import.meta.env.VITE_ADMIN_PASSWORD ?? '').trim();
  if (envPassword) {
    const envHash = await hashPassword(envPassword);
    return candidateHash === envHash;
  }

  return candidateHash === FALLBACK_PASS_HASH;
}

export async function updateAdminPassword(
  oldPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const valid = await verifyAdminPassword(oldPassword);
  if (!valid) {
    return { ok: false, error: 'Wrong Password, Try Again' };
  }
  if (newPassword.trim().length < 4) {
    return { ok: false, error: 'New password must be at least 4 characters long.' };
  }
  const newHash = await hashPassword(newPassword.trim());
  try {
    window.localStorage.setItem(KEYS.adminPassHash, newHash);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not save the new password in browser storage.' };
  }
}

export function compressImageFile(
  file: File,
  maxDimension = 850,
  quality = 0.74
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
