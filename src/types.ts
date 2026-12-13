export type Language = 'km' | 'en';

export type UserRole = 'super_admin' | 'admin' | 'manager' | 'user';

export type AccountStatus = 'active' | 'disabled';

export type DocumentFlowType = 'incoming' | 'outgoing';

export type DocumentStatus =
  | 'received'
  | 'processing'
  | 'reviewing'
  | 'completed'
  | 'archived';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  department?: string;
  position?: string;
  status: AccountStatus;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DocumentRecord {
  id: string;
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  registryNumber: string;
  letterNumber: string;
  flowType: DocumentFlowType;
  category: string;
  title: string;
  source: string;
  status: DocumentStatus;
  docDate: string; // YYYY-MM-DD
  dueDate?: string;
  completedDate?: string;
  assignedTo?: string;
  notes?: string;
  trackingStep: number; // 1..5
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomHoliday {
  id: string;
  date: string; // YYYY-MM-DD
  nameKm: string;
  nameEn: string;
  type: 'public' | 'department';
  ownerId: string;
  createdAt?: unknown;
}

export interface DocumentSource {
  id: string;
  nameKm: string;
  nameEn: string;
  code: string;
  category: 'ministry' | 'department' | 'provincial' | 'external';
  ownerId: string;
  createdAt?: unknown;
}

export type AuditAction =
  | 'delete_document'
  | 'update_document'
  | 'delete_holiday'
  | 'delete_source'
  | 'create_user'
  | 'delete_user'
  | 'update_role'
  | 'update_settings';

export interface AuditLog {
  id: string;
  actorId: string;
  actorEmail: string;
  actorName: string;
  actorRole: UserRole;
  action: AuditAction;
  targetId: string;
  targetLabel: string;
  details: string;
  createdAt?: unknown;
}

export interface SystemSettings {
  ministryNameKm: string;
  ministryNameEn: string;
  departmentNameKm: string;
  departmentNameEn: string;
  registryPrefix: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export type DashboardSection =
  | 'overview'
  | 'register'
  | 'incoming'
  | 'outgoing'
  | 'completed'
  | 'all_docs'
  | 'tracking'
  | 'sources'
  | 'calendar'
  | 'reports'
  | 'users'
  | 'audit'
  | 'settings';

export type ReportPeriodType =
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'semester'
  | 'nine_month'
  | 'annual';
