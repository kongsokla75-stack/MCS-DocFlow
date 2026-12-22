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

<<<<<<< HEAD
=======
export type TrackingScope = 'internal_department' | 'ministry_leadership';

export type RoutingStageCode =
  | 'dept_receive'
  | 'dept_register'
  | 'dept_office_chief'
  | 'dept_deputy_director'
  | 'dept_director'
  | 'min_deputy_gd'
  | 'min_gd'
  | 'min_under_sec_state'
  | 'min_sec_state'
  | 'min_minister';

export type RoutingDecision =
  | 'pending'
  | 'forwarded'
  | 'approved'
  | 'returned'
  | 'signed';

export interface RoutingStepLog {
  id: string;
  docId: string;
  stepNumber: number; // 1..10
  stageCode: RoutingStageCode;
  phase: TrackingScope;
  leaderRole: string;
  leaderName: string;
  decision: RoutingDecision;
  actionDate: string; // YYYY-MM-DD
  remarks: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  createdAt?: unknown;
}

>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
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
<<<<<<< HEAD
  trackingStep: number; // 1..5
=======
  trackingStep: number; // 1..10 (1..5 internal department, 6..10 ministry leadership to Minister)
  trackingScope?: TrackingScope;
  routingStageCode?: RoutingStageCode;
  currentHolderRole?: string;
  currentHolderName?: string;
  routingDecision?: RoutingDecision;
  forwardedOutDate?: string;
  ministerDecisionDate?: string;
  routingRemarks?: string;
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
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
