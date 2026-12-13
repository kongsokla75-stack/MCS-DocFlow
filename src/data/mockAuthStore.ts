import {
  AuditLog,
  CustomHoliday,
  DocumentRecord,
  DocumentSource,
  SystemSettings,
  UserProfile,
  UserRole,
} from '../types';
import { formatIsoDate } from './cambodiaHolidays';

const KEYS = {
  USERS: 'mcs_mock_users_v1',
  DOCS: 'mcs_mock_docs_v1',
  HOLIDAYS: 'mcs_mock_holidays_v1',
  SOURCES: 'mcs_mock_sources_v1',
  AUDITS: 'mcs_mock_audits_v1',
  SETTINGS: 'mcs_mock_settings_v1',
};

export interface StoredUserProfile extends UserProfile {
  password?: string;
}

const SEED_ACCOUNTS: Array<{
  uid: string;
  email: string;
  role: UserRole;
  displayName: string;
  department: string;
  position: string;
}> = [
  {
    uid: 'mock_super_admin_1',
    email: 'superadmin@mcs.gov.kh',
    role: 'super_admin',
    displayName: 'ឯកឧត្តម គង់ សុខឡា',
    department: 'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក',
    position: 'Super Admin',
  },
  {
    uid: 'mock_admin_2',
    email: 'admin@mcs.gov.kh',
    role: 'admin',
    displayName: 'លោកស្រី ចាន់ ម៉ាលី',
    department: 'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក',
    position: 'System Admin',
  },
  {
    uid: 'mock_manager_3',
    email: 'manager@mcs.gov.kh',
    role: 'manager',
    displayName: 'លោក សុខ វិបុល',
    department: 'ការិយាល័យរបៀប និងបណ្ណសារ',
    position: 'Manager / Supervisor',
  },
  {
    uid: 'mock_user_4',
    email: 'officer@mcs.gov.kh',
    role: 'user',
    displayName: 'កញ្ញា ពេជ្រ សោភា',
    department: 'ការិយាល័យបុគ្គលិក',
    position: 'Department Officer',
  },
];

function shiftDateFromToday(offsetDays: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
  return formatIsoDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

function getMondayOffsetDate(dayIndexMon0: number): string {
  const now = new Date();
  const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffToMon = (dt.getDay() + 6) % 7;
  const target = new Date(dt);
  target.setDate(dt.getDate() - diffToMon + dayIndexMon0);
  return formatIsoDate(target.getFullYear(), target.getMonth() + 1, target.getDate());
}

function createInitialUsers(): StoredUserProfile[] {
  return SEED_ACCOUNTS.map((acc) => ({
    uid: acc.uid,
    email: acc.email,
    displayName: acc.displayName,
    role: acc.role,
    department: acc.department,
    position: acc.position,
    status: 'active',
    createdBy: 'system',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}

function createInitialDocs(): DocumentRecord[] {
  const yr = new Date().getFullYear();
  const monDate = getMondayOffsetDate(0);
  const tueDate = getMondayOffsetDate(1);
  const wedDate = getMondayOffsetDate(2);
  const thuDate = getMondayOffsetDate(3);
  const friDate = getMondayOffsetDate(4);
  const todayDate = shiftDateFromToday(0);

  return [
    {
      id: 'doc_seed_1',
      ownerId: 'mock_user_4',
      ownerEmail: 'officer@mcs.gov.kh',
      ownerName: 'កញ្ញា ពេជ្រ សោភា',
      registryNumber: `MCS-${yr}-0001`,
      letterNumber: '១១២/២៦ ម.ស.',
      flowType: 'incoming',
      category: 'official_letter',
      title: 'សំណើសុំពិនិត្យ និងផ្តល់យោបល់លើសេចក្តីព្រាងអនុក្រឹត្យស្តីពីការគ្រប់គ្រងមន្ត្រីរាជការ',
      source: 'ទីស្តីការគណៈរដ្ឋមន្ត្រី',
      status: 'reviewing',
      docDate: monDate,
      dueDate: friDate,
      completedDate: '',
      assignedTo: 'លោក សុខ វិបុល',
      notes: 'ដាក់ជូនថ្នាក់ដឹកនាំនាយកដ្ឋានពិនិត្យសម្រេចក្នុងសប្តាហ៍នេះ',
      trackingStep: 3,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'doc_seed_2',
      ownerId: 'mock_super_admin_1',
      ownerEmail: 'superadmin@mcs.gov.kh',
      ownerName: 'ឯកឧត្តម គង់ សុខឡា',
      registryNumber: `MCS-${yr}-0002`,
      letterNumber: '១១៣/២៦ ម.ស.',
      flowType: 'outgoing',
      category: 'decision',
      title: 'លិខិតបញ្ជូនរបាយការណ៍វឌ្ឍនភាពការងារកំណែទម្រង់រដ្ឋបាលសាធារណៈប្រចាំសប្តាហ៍',
      source: 'ខុទ្ទកាល័យរដ្ឋមន្ត្រី ក្រសួងមុខងារសាធារណៈ',
      status: 'completed',
      docDate: tueDate,
      dueDate: wedDate,
      completedDate: wedDate,
      assignedTo: 'លោកស្រី ចាន់ ម៉ាលី',
      notes: 'បានបញ្ជូន និងរក្សាទុកក្នុងទូឯកសារ B2',
      trackingStep: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'doc_seed_3',
      ownerId: 'mock_user_4',
      ownerEmail: 'officer@mcs.gov.kh',
      ownerName: 'កញ្ញា ពេជ្រ សោភា',
      registryNumber: `MCS-${yr}-0003`,
      letterNumber: '០៨៩/២៦ សហវ.',
      flowType: 'incoming',
      category: 'invitation',
      title: 'លិខិតអញ្ជើញចូលរួមកិច្ចប្រជុំពិភាក្សាលើផែនការថវិកាកម្មវិធីឆ្នាំបន្ទាប់',
      source: 'ក្រសួងសេដ្ឋកិច្ច និងហិរញ្ញវត្ថុ',
      status: 'processing',
      docDate: todayDate,
      dueDate: friDate,
      completedDate: '',
      assignedTo: 'កញ្ញា ពេជ្រ សោភា',
      notes: 'កំពុងរៀបចំបញ្ជីមន្ត្រីចូលរួមប្រជុំ',
      trackingStep: 4,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'doc_seed_4',
      ownerId: 'mock_admin_2',
      ownerEmail: 'admin@mcs.gov.kh',
      ownerName: 'លោកស្រី ចាន់ ម៉ាលី',
      registryNumber: `MCS-${yr}-0004`,
      letterNumber: '១១៥/២៦ ម.ស.',
      flowType: 'outgoing',
      category: 'circular',
      title: 'សារាចរណែនាំស្តីពីការធ្វើបច្ចុប្បន្នភាពទិន្នន័យមន្ត្រីរាជការតាមមន្ទីររាជធានី-ខេត្ត',
      source: 'មន្ទីរមុខងារសាធារណៈរាជធានី-ខេត្ត',
      status: 'received',
      docDate: thuDate,
      dueDate: '',
      completedDate: '',
      assignedTo: 'លោក សុខ វិបុល',
      notes: 'ចុះបញ្ជីរួចរាល់ រង់ចាំចុះហត្ថលេខាបញ្ជូន',
      trackingStep: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'doc_seed_5',
      ownerId: 'mock_manager_3',
      ownerEmail: 'manager@mcs.gov.kh',
      ownerName: 'លោក សុខ វិបុល',
      registryNumber: `MCS-${yr}-0005`,
      letterNumber: '០៩៨/២៦ ម.ស.',
      flowType: 'incoming',
      category: 'report',
      title: 'របាយការណ៍ស្តីពីវត្តមាន និងវិន័យការងារមន្ត្រីរាជការប្រចាំខែមុន',
      source: 'អគ្គនាយកដ្ឋានគ្រប់គ្រងមន្ត្រីរាជការ',
      status: 'completed',
      docDate: shiftDateFromToday(-10),
      dueDate: shiftDateFromToday(-7),
      completedDate: shiftDateFromToday(-8),
      assignedTo: 'លោក សុខ វិបុល',
      notes: 'បានបញ្ចប់ និងផ្ទៀងផ្ទាត់រួចរាល់',
      trackingStep: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

function readJson<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore parse error
  }
  const initial = fallback();
  try {
    localStorage.setItem(key, JSON.stringify(initial));
  } catch {
    // ignore storage error
  }
  return initial;
}

function writeJson<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

function resolveDefaultRole(email: string): UserRole {
  const lower = email.trim().toLowerCase();
  if (lower === 'kongsokla75@gmail.com' || lower === 'superadmin@mcs.gov.kh') {
    return 'super_admin';
  }
  if (lower === 'admin@mcs.gov.kh') return 'admin';
  if (lower === 'manager@mcs.gov.kh') return 'manager';
  return 'user';
}

export const mockStore = {
  getUsers(): StoredUserProfile[] {
    return readJson(KEYS.USERS, createInitialUsers);
  },

  saveUsers(users: StoredUserProfile[]): void {
    writeJson(KEYS.USERS, users);
  },

  syncFirebaseUserProfile(
    firebaseUser: {
      uid: string;
      email: string | null;
      displayName: string | null;
    },
    extra?: { displayName?: string; department?: string }
  ): UserProfile {
    const emailLower = (firebaseUser.email || '').trim().toLowerCase();
    const users = this.getUsers();
    const nowIso = new Date().toISOString();

    const byUidIndex = users.findIndex((u) => u.uid === firebaseUser.uid);
    const byEmailIndex =
      byUidIndex === -1 && emailLower
        ? users.findIndex((u) => u.email.toLowerCase() === emailLower)
        : -1;
    const matchIndex = byUidIndex !== -1 ? byUidIndex : byEmailIndex;

    if (matchIndex !== -1) {
      const existing = users[matchIndex];
      const updated: StoredUserProfile = {
        ...existing,
        uid: firebaseUser.uid,
        email: firebaseUser.email || existing.email,
        displayName:
          extra?.displayName?.trim() ||
          firebaseUser.displayName ||
          existing.displayName ||
          (emailLower ? emailLower.split('@')[0] : 'Officer'),
        department: extra?.department?.trim() || existing.department,
        updatedAt: nowIso,
      };
      const nextUsers = [...users];
      nextUsers[matchIndex] = updated;
      this.saveUsers(nextUsers);
      const { password: _pw, ...profile } = updated;
      return profile;
    }

    const defaultRole = resolveDefaultRole(emailLower);
    const newProfile: StoredUserProfile = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      displayName:
        extra?.displayName?.trim() ||
        firebaseUser.displayName ||
        (emailLower ? emailLower.split('@')[0] : 'Officer'),
      role: defaultRole,
      department: extra?.department?.trim() || 'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក',
      position:
        defaultRole === 'super_admin'
          ? 'Super Admin'
          : defaultRole === 'admin'
          ? 'System Admin'
          : defaultRole === 'manager'
          ? 'Manager / Supervisor'
          : 'Officer',
      status: 'active',
      createdBy: firebaseUser.uid,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    this.saveUsers([...users, newProfile]);
    const { password: _pw, ...profile } = newProfile;
    return profile;
  },

  getDocuments(): DocumentRecord[] {
    return readJson(KEYS.DOCS, createInitialDocs);
  },

  saveDocuments(docs: DocumentRecord[]): void {
    writeJson(KEYS.DOCS, docs);
  },

  getHolidays(): CustomHoliday[] {
    return readJson(KEYS.HOLIDAYS, () => []);
  },

  saveHolidays(holidays: CustomHoliday[]): void {
    writeJson(KEYS.HOLIDAYS, holidays);
  },

  getSources(): DocumentSource[] {
    return readJson(KEYS.SOURCES, () => []);
  },

  saveSources(sources: DocumentSource[]): void {
    writeJson(KEYS.SOURCES, sources);
  },

  getAudits(): AuditLog[] {
    return readJson(KEYS.AUDITS, () => []);
  },

  saveAudits(audits: AuditLog[]): void {
    writeJson(KEYS.AUDITS, audits);
  },

  getSettings(): SystemSettings {
    return readJson(KEYS.SETTINGS, () => ({
      ministryNameKm: 'ក្រសួងមុខងារសាធារណៈ',
      ministryNameEn: 'Ministry of Civil Service',
      departmentNameKm: 'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក',
      departmentNameEn: 'Department of Administration & Personnel',
      registryPrefix: 'MCS',
    }));
  },

  saveSettings(settings: SystemSettings): void {
    writeJson(KEYS.SETTINGS, settings);
  },
};
