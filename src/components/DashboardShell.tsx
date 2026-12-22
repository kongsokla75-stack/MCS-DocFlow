import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  FilePlus2,
  Files,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Route,
  Building2,
  CalendarDays,
  Printer,
  Users,
  History,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Home,
} from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AuditLog,
  CustomHoliday,
  DashboardSection,
  DocumentFlowType,
  DocumentRecord,
  DocumentSource,
  DocumentStatus,
  Language,
<<<<<<< HEAD
  SystemSettings,
  UserProfile,
} from '../types';
import { getRoleLabel, t } from '../i18n';
=======
  RoutingDecision,
  SystemSettings,
  UserProfile,
} from '../types';
import { getRoleLabel, getTrackingStage, t } from '../i18n';
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
import { Logo } from './Logo';
import { OverviewDashboard } from './OverviewDashboard';
import { DocumentForm, DocumentFormPayload, DocumentModal } from './DocumentModal';
import { DocumentListView } from './DocumentListView';
import { DocumentTrackingView } from './DocumentTrackingView';
import { SourcesManagerView } from './SourcesManagerView';
import { HolidayCalendarView } from './HolidayCalendarView';
import { ReportsPrintView } from './ReportsPrintView';
import { UserManagementView } from './UserManagementView';
import { AuditLogsView } from './AuditLogsView';
import { SystemSettingsView } from './SystemSettingsView';

interface DashboardShellProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  userProfile: UserProfile;
  onSignOut: () => Promise<void>;
  onGoHome: () => void;
}

const DEFAULT_SETTINGS: SystemSettings = {
  ministryNameKm: 'ក្រសួងមុខងារសាធារណៈ',
  ministryNameEn: 'Ministry of Civil Service',
  departmentNameKm: 'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក',
  departmentNameEn: 'Department of Administration & Personnel',
  registryPrefix: 'MCS',
};

export const DashboardShell: React.FC<DashboardShellProps> = ({
  lang,
  onChangeLang,
  userProfile,
  onSignOut,
  onGoHome,
}) => {
  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isSupervisorOrAbove =
    userProfile.role === 'super_admin' ||
    userProfile.role === 'admin' ||
    userProfile.role === 'manager';

  const [scope, setScope] = useState<'mine' | 'department'>(
    isSupervisorOrAbove ? 'department' : 'mine'
  );

  // State
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [customHolidays, setCustomHolidays] = useState<CustomHoliday[]>([]);
  const [customSources, setCustomSources] = useState<DocumentSource[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentRecord | null>(null);
  const [modalDefaultFlow, setModalDefaultFlow] = useState<DocumentFlowType>('incoming');
  const [modalDefaultDate, setModalDefaultDate] = useState<string | undefined>(undefined);

  const forwardError = (err: unknown, op: OperationType, path: string) => {
    try {
      handleFirestoreError(err, op, path);
    } catch (wrappedErr) {
      setFatalError(wrappedErr as Error);
    }
  };

  // Real-time Firestore Subscriptions
  useEffect(() => {
    setLoadingDocs(true);
    const effectiveMine = !isSupervisorOrAbove || scope === 'mine';
    const q = effectiveMine
      ? query(
          collection(db, 'documents'),
          where('ownerId', '==', userProfile.uid),
          limit(300)
        )
      : query(collection(db, 'documents'), limit(300));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: DocumentRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DocumentRecord, 'id'>),
        }));
        items.sort((a, b) => (b.docDate || '').localeCompare(a.docDate || ''));
        setDocuments(items);
        setLoadingDocs(false);
      },
      (err) => {
        setLoadingDocs(false);
        forwardError(err, OperationType.LIST, 'documents');
      }
    );
    return unsub;
  }, [userProfile.uid, isSupervisorOrAbove, scope]);

  useEffect(() => {
    const q = isSupervisorOrAbove
      ? query(collection(db, 'customHolidays'), limit(100))
      : query(
          collection(db, 'customHolidays'),
          where('ownerId', '==', userProfile.uid),
          limit(100)
        );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setCustomHolidays(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CustomHoliday, 'id'>),
          }))
        );
      },
      (err) => forwardError(err, OperationType.LIST, 'customHolidays')
    );
    return unsub;
  }, [userProfile.uid, isSupervisorOrAbove]);

  useEffect(() => {
    const q = query(collection(db, 'documentSources'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setCustomSources(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DocumentSource, 'id'>),
          }))
        );
      },
      (err) => forwardError(err, OperationType.LIST, 'documentSources')
    );
    return unsub;
  }, []);

  useEffect(() => {
    if (userProfile.role !== 'super_admin' && userProfile.role !== 'admin') {
      setUsersList([]);
      return;
    }
    const q = query(collection(db, 'users'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setUsersList(snap.docs.map((d) => d.data() as UserProfile));
      },
      (err) => forwardError(err, OperationType.LIST, 'users')
    );
    return unsub;
  }, [userProfile.role]);

  useEffect(() => {
    if (!isSupervisorOrAbove) {
      setAuditLogs([]);
      return;
    }
    const q =
      userProfile.role === 'manager'
        ? query(
            collection(db, 'auditLogs'),
            where('actorId', '==', userProfile.uid),
            limit(100)
          )
        : query(collection(db, 'auditLogs'), limit(150));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AuditLog, 'id'>),
        }));
        list.sort((a, b) => {
          const tA = (a.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
          const tB = (b.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
          return tB - tA;
        });
        setAuditLogs(list);
      },
      (err) => forwardError(err, OperationType.LIST, 'auditLogs')
    );
    return unsub;
  }, [isSupervisorOrAbove, userProfile.role, userProfile.uid]);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'systemSettings', 'department'),
      (snap) => {
        if (snap.exists()) {
          setSettings(snap.data() as SystemSettings);
        }
      },
      (err) => forwardError(err, OperationType.GET, 'systemSettings/department')
    );
    return unsub;
  }, []);

  if (fatalError) {
    throw fatalError;
  }

  const suggestedRegistryNumber = useMemo(() => {
    const yr = new Date().getFullYear();
    const nextNum = String(documents.length + 1).padStart(4, '0');
    return `${settings.registryPrefix || 'MCS'}-${yr}-${nextNum}`;
  }, [documents.length, settings.registryPrefix]);

  // Document CRUD Handlers
  const handleSaveDocument = async (
    payload: DocumentFormPayload,
    existingId?: string
  ) => {
<<<<<<< HEAD
    if (existingId) {
      try {
        await updateDoc(doc(db, 'documents', existingId), {
          ...payload,
=======
    const stageDef = getTrackingStage(payload.trackingStep);
    const today = new Date().toISOString().slice(0, 10);
    const routingSummary = {
      trackingScope: stageDef.phase,
      routingStageCode: stageDef.code,
      currentHolderRole: stageDef.roleKey,
      ...(stageDef.step >= 6 ? { forwardedOutDate: today } : {}),
      ...(stageDef.step === 10
        ? { ministerDecisionDate: payload.completedDate || today }
        : {}),
    };

    if (existingId) {
      const existingDoc = documents.find((d) => d.id === existingId);
      const preservedForwarded =
        existingDoc?.forwardedOutDate ||
        (stageDef.step >= 6 ? today : '');
      const preservedMinisterDate =
        existingDoc?.ministerDecisionDate ||
        (stageDef.step === 10 ? payload.completedDate || today : '');

      try {
        await updateDoc(doc(db, 'documents', existingId), {
          ...payload,
          trackingScope: stageDef.phase,
          routingStageCode: stageDef.code,
          currentHolderRole: stageDef.roleKey,
          forwardedOutDate: preservedForwarded,
          ministerDecisionDate: preservedMinisterDate,
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `documents/${existingId}`);
      }
    } else {
      try {
        await addDoc(collection(db, 'documents'), {
          ...payload,
<<<<<<< HEAD
=======
          ...routingSummary,
          routingDecision: payload.status === 'completed' ? 'approved' : 'pending',
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
          ownerId: userProfile.uid,
          ownerEmail: userProfile.email,
          ownerName: userProfile.displayName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'documents');
      }
    }
  };

  const handleDeleteDocument = async (
    targetDoc: DocumentRecord,
    reason: string
  ) => {
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'documents', targetDoc.id));
      batch.set(doc(db, 'auditLogs', `del_${targetDoc.id}`), {
        actorId: userProfile.uid,
        actorEmail: userProfile.email,
        actorName: userProfile.displayName,
        actorRole: userProfile.role,
        action: 'delete_document',
        targetId: targetDoc.id,
        targetLabel: `${targetDoc.registryNumber} · ${targetDoc.title}`.slice(0, 300),
        details: reason.slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `documents/${targetDoc.id}`);
    }
  };

  const handleQuickComplete = async (targetDoc: DocumentRecord) => {
    const today = new Date().toISOString().slice(0, 10);
<<<<<<< HEAD
    try {
      await updateDoc(doc(db, 'documents', targetDoc.id), {
        status: 'completed',
        trackingStep: 5,
=======
    const isMinistry =
      targetDoc.trackingScope === 'ministry_leadership' ||
      (targetDoc.trackingStep ?? 1) >= 6;
    const finalStep = isMinistry ? 10 : 5;
    const stageDef = getTrackingStage(finalStep);

    try {
      await updateDoc(doc(db, 'documents', targetDoc.id), {
        status: 'completed',
        trackingStep: finalStep,
        trackingScope: stageDef.phase,
        routingStageCode: stageDef.code,
        currentHolderRole: stageDef.roleKey,
        routingDecision: isMinistry ? 'signed' : 'approved',
        ...(isMinistry
          ? {
              forwardedOutDate: targetDoc.forwardedOutDate || today,
              ministerDecisionDate: targetDoc.ministerDecisionDate || today,
            }
          : {}),
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
        completedDate: today,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `documents/${targetDoc.id}`);
    }
  };

  const handleAdvanceStage = async (
    targetDoc: DocumentRecord,
    nextStep: number,
<<<<<<< HEAD
    nextStatus: DocumentStatus
  ) => {
    const completedDate =
      nextStatus === 'completed'
        ? targetDoc.completedDate || new Date().toISOString().slice(0, 10)
        : targetDoc.completedDate || '';

    try {
      await updateDoc(doc(db, 'documents', targetDoc.id), {
        trackingStep: nextStep,
=======
    nextStatus: DocumentStatus,
    routingMeta?: {
      leaderName?: string;
      decision?: RoutingDecision;
      actionDate?: string;
      remarks?: string;
    }
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const stageDef = getTrackingStage(nextStep);
    const actionDate =
      routingMeta?.actionDate && /^\d{4}-\d{2}-\d{2}$/.test(routingMeta.actionDate)
        ? routingMeta.actionDate
        : today;
    const decision: RoutingDecision =
      routingMeta?.decision ||
      (stageDef.step === 10
        ? 'signed'
        : stageDef.step === 5 && nextStatus === 'completed'
        ? 'approved'
        : 'forwarded');
    const leaderName = (routingMeta?.leaderName || '').trim().slice(0, 120);
    const remarks = (routingMeta?.remarks || '').trim().slice(0, 500);

    const completedDate =
      nextStatus === 'completed'
        ? targetDoc.completedDate || actionDate
        : targetDoc.completedDate || '';
    const forwardedOutDate =
      stageDef.step >= 6
        ? targetDoc.forwardedOutDate || actionDate
        : targetDoc.forwardedOutDate || '';
    const ministerDecisionDate =
      stageDef.step === 10 && (decision === 'signed' || decision === 'approved')
        ? targetDoc.ministerDecisionDate || actionDate
        : targetDoc.ministerDecisionDate || '';

    const stepId = `step_${Date.now()}_${stageDef.step}`;

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'documents', targetDoc.id), {
        trackingStep: stageDef.step,
        trackingScope: stageDef.phase,
        routingStageCode: stageDef.code,
        currentHolderRole: stageDef.roleKey,
        currentHolderName: leaderName,
        routingDecision: decision,
        forwardedOutDate,
        ministerDecisionDate,
        routingRemarks: remarks,
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
        status: nextStatus,
        completedDate,
        updatedAt: serverTimestamp(),
      });
<<<<<<< HEAD
=======
      batch.set(doc(db, 'documents', targetDoc.id, 'routingSteps', stepId), {
        docId: targetDoc.id,
        stepNumber: stageDef.step,
        stageCode: stageDef.code,
        phase: stageDef.phase,
        leaderRole: stageDef.roleKey,
        leaderName,
        decision,
        actionDate,
        remarks,
        actorId: userProfile.uid,
        actorName: (userProfile.displayName || userProfile.email || '').slice(0, 120),
        actorRole: userProfile.role,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `documents/${targetDoc.id}`);
    }
  };

  const handleAddHoliday = async (payload: {
    date: string;
    nameKm: string;
    nameEn: string;
    type: 'public' | 'department';
  }) => {
    try {
      await addDoc(collection(db, 'customHolidays'), {
        ...payload,
        ownerId: userProfile.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'customHolidays');
    }
  };

  const handleDeleteHoliday = async (id: string) => {
    const target = customHolidays.find((h) => h.id === id);
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'customHolidays', id));
      batch.set(doc(db, 'auditLogs', `del_hol_${id}`), {
        actorId: userProfile.uid,
        actorEmail: userProfile.email,
        actorName: userProfile.displayName,
        actorRole: userProfile.role,
        action: 'delete_holiday',
        targetId: id,
        targetLabel: target ? `${target.date} · ${target.nameEn}`.slice(0, 300) : id,
        details: 'Removed custom holiday from calendar',
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `customHolidays/${id}`);
    }
  };

  const handleAddSource = async (payload: {
    nameKm: string;
    nameEn: string;
    code: string;
    category: 'ministry' | 'department' | 'provincial' | 'external';
  }) => {
    try {
      await addDoc(collection(db, 'documentSources'), {
        ...payload,
        ownerId: userProfile.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'documentSources');
    }
  };

  const handleDeleteSource = async (id: string) => {
    const target = customSources.find((s) => s.id === id);
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'documentSources', id));
      batch.set(doc(db, 'auditLogs', `del_src_${id}`), {
        actorId: userProfile.uid,
        actorEmail: userProfile.email,
        actorName: userProfile.displayName,
        actorRole: userProfile.role,
        action: 'delete_source',
        targetId: id,
        targetLabel: target ? `${target.code} · ${target.nameEn}`.slice(0, 300) : id,
        details: 'Removed document source entry',
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `documentSources/${id}`);
    }
  };

  const handleSaveSettings = async (next: SystemSettings) => {
    const clean: SystemSettings = {
      ministryNameKm: next.ministryNameKm.trim().slice(0, 160),
      ministryNameEn: next.ministryNameEn.trim().slice(0, 160),
      departmentNameKm: next.departmentNameKm.trim().slice(0, 160),
      departmentNameEn: next.departmentNameEn.trim().slice(0, 160),
      registryPrefix: next.registryPrefix.trim().slice(0, 24),
    };

    try {
      await setDoc(doc(db, 'systemSettings', 'department'), {
        ...clean,
        updatedBy: userProfile.uid,
        updatedAt: serverTimestamp(),
      });
      await addDoc(collection(db, 'auditLogs'), {
        actorId: userProfile.uid,
        actorEmail: userProfile.email,
        actorName: userProfile.displayName,
        actorRole: userProfile.role,
        action: 'update_settings',
        targetId: 'department',
        targetLabel: clean.departmentNameEn,
        details: `Updated department settings (prefix: ${clean.registryPrefix})`,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'systemSettings/department');
    }
  };

  const navItems: Array<{
    id: DashboardSection;
    label: string;
    icon: React.FC<{ className?: string }>;
    visible: boolean;
  }> = [
    { id: 'overview', label: t(lang, 'secOverview'), icon: LayoutDashboard, visible: true },
    { id: 'register', label: t(lang, 'secRegister'), icon: FilePlus2, visible: true },
    { id: 'all_docs', label: t(lang, 'secAllDocs'), icon: Files, visible: true },
    { id: 'incoming', label: t(lang, 'secIncoming'), icon: ArrowDownLeft, visible: true },
    { id: 'outgoing', label: t(lang, 'secOutgoing'), icon: ArrowUpRight, visible: true },
    { id: 'completed', label: t(lang, 'secCompleted'), icon: CheckCircle2, visible: true },
    { id: 'tracking', label: t(lang, 'secTracking'), icon: Route, visible: true },
    { id: 'sources', label: t(lang, 'secSources'), icon: Building2, visible: true },
    { id: 'calendar', label: t(lang, 'secCalendar'), icon: CalendarDays, visible: true },
    { id: 'reports', label: t(lang, 'secReports'), icon: Printer, visible: true },
    {
      id: 'users',
      label: t(lang, 'secUsers'),
      icon: Users,
      visible: userProfile.role === 'super_admin',
    },
    {
      id: 'audit',
      label: t(lang, 'secAudit'),
      icon: History,
      visible: isSupervisorOrAbove,
    },
    {
      id: 'settings',
      label: t(lang, 'secSettings'),
      icon: Settings,
      visible: isSupervisorOrAbove,
    },
  ];

  const openNewDocModal = (flow: DocumentFlowType = 'incoming', isoDate?: string) => {
    setEditingDoc(null);
    setModalDefaultFlow(flow);
    setModalDefaultDate(isoDate);
    setModalOpen(true);
  };

  const openEditDocModal = (docRecord: DocumentRecord) => {
    setEditingDoc(docRecord);
    setModalDefaultFlow(docRecord.flowType);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F6] flex">
      {/* Desktop Expandable/Collapsible Sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col bg-[#7C2D12] text-orange-50 border-r border-orange-950/30 transition-all duration-200 shrink-0 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-orange-900/60">
          <button
            type="button"
            onClick={onGoHome}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-lg"
            title={lang === 'km' ? 'ទំព័រដើម' : 'Homepage'}
          >
            <Logo compact={sidebarCollapsed} dark />
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="p-1.5 rounded-lg text-orange-200 hover:text-white hover:bg-orange-800/60 transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => item.visible)
            .map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EA580C] text-white'
                      : 'text-orange-100/85 hover:bg-orange-900/60 hover:text-white'
                  } ${sidebarCollapsed ? 'justify-center' : ''}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
        </nav>

        <div className="p-3 border-t border-orange-900/60 space-y-1">
          <button
            type="button"
            onClick={onGoHome}
            title={lang === 'km' ? 'ទំព័រដើម' : 'Homepage'}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-orange-100/80 hover:bg-orange-900/60 hover:text-white transition-colors cursor-pointer ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && (
              <span>{lang === 'km' ? 'ទំព័រដើម' : 'Homepage'}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => void onSignOut()}
            title={t(lang, 'signOut')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-orange-100/90 hover:bg-orange-900/60 hover:text-white transition-colors cursor-pointer ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>{t(lang, 'signOut')}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-stone-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-[#7C2D12] text-orange-50 flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-orange-900/60">
              <Logo dark />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-orange-200 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
              {navItems
                .filter((item) => item.visible)
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#EA580C] text-white'
                          : 'text-orange-100/90 hover:bg-orange-900/60'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
            </nav>
            <div className="p-3 border-t border-orange-900/60 space-y-1">
              <button
                type="button"
                onClick={onGoHome}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-orange-100 hover:bg-orange-900/60"
              >
                <Home className="w-4 h-4" />
                <span>{lang === 'km' ? 'ទំព័រដើម' : 'Homepage'}</span>
              </button>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-orange-100 hover:bg-orange-900/60"
              >
                <LogOut className="w-4 h-4" />
                <span>{t(lang, 'signOut')}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="no-print sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="text-xs text-stone-500 truncate">
                {lang === 'km' ? settings.ministryNameKm : settings.ministryNameEn} ·{' '}
                {lang === 'km' ? settings.departmentNameKm : settings.departmentNameEn}
              </div>
              <div className="text-sm font-bold text-stone-900 truncate">
                {navItems.find((n) => n.id === activeSection)?.label}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isSupervisorOrAbove && (
              <div className="hidden md:inline-flex p-1 bg-stone-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setScope('mine')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    scope === 'mine'
                      ? 'bg-white text-[#9A3412] shadow-xs'
                      : 'text-stone-600'
                  }`}
                >
                  {t(lang, 'myDataScope')}
                </button>
                <button
                  type="button"
                  onClick={() => setScope('department')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    scope === 'department'
                      ? 'bg-white text-[#9A3412] shadow-xs'
                      : 'text-stone-600'
                  }`}
                >
                  {t(lang, 'allDeptScope')}
                </button>
              </div>
            )}

            <div className="inline-flex p-1 bg-stone-100 rounded-xl">
              <button
                type="button"
                onClick={() => onChangeLang('km')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  lang === 'km' ? 'bg-white text-[#9A3412] shadow-xs' : 'text-stone-600'
                }`}
              >
                ខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-white text-[#9A3412] shadow-xs' : 'text-stone-600'
                }`}
              >
                EN
              </button>
            </div>

            <div className="hidden sm:block text-right pl-2 border-l border-stone-200">
              <div className="text-xs font-semibold text-stone-900 max-w-[140px] truncate">
                {userProfile.displayName}
              </div>
              <div className="text-[11px] text-[#C2410C] font-medium max-w-[140px] truncate">
                {getRoleLabel(lang, userProfile.role)}
              </div>
            </div>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto">
          {loadingDocs ? (
            <div className="space-y-4">
              <div className="h-8 w-56 bg-stone-200/70 rounded-xl animate-pulse" />
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-28 bg-white border border-stone-200 rounded-2xl animate-pulse"
                  />
                ))}
              </div>
              <div className="h-80 bg-white border border-stone-200 rounded-2xl animate-pulse" />
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <OverviewDashboard
                  lang={lang}
                  documents={documents}
                  customHolidays={customHolidays}
                  onNavigate={setActiveSection}
                  onAddNew={() => openNewDocModal('incoming')}
                  onEditDoc={openEditDocModal}
                  onQuickCompleteDoc={handleQuickComplete}
                />
              )}

              {activeSection === 'register' && (
                <div className="max-w-3xl space-y-6">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
                      {t(lang, 'secRegister')}
                    </h1>
                    <p className="text-sm text-stone-500 mt-0.5">
                      {lang === 'km'
                        ? 'ចុះបញ្ជីលិខិតចូល ឬលិខិតចេញថ្មីទៅក្នុងប្រព័ន្ធនាយកដ្ឋាន'
                        : 'Register a new incoming or outgoing correspondence record'}
                    </p>
                  </div>
                  <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8">
                    <DocumentForm
                      lang={lang}
                      suggestedRegistryNumber={suggestedRegistryNumber}
                      customSources={customSources}
                      onSave={async (payload) => {
                        await handleSaveDocument(payload);
                        setActiveSection('all_docs');
                      }}
                    />
                  </div>
                </div>
              )}

              {activeSection === 'all_docs' && (
                <DocumentListView
                  lang={lang}
                  documents={documents}
                  userRole={userProfile.role}
                  currentUid={userProfile.uid}
                  title={t(lang, 'secAllDocs')}
                  subtitle={
                    lang === 'km'
                      ? 'បញ្ជីឯកសារចេញចូលទាំងអស់ ព្រមទាំងស្វែងរក និងកែប្រែ'
                      : 'Complete searchable registry of incoming and outgoing documents'
                  }
                  onAddNew={() => openNewDocModal('incoming')}
                  onEdit={openEditDocModal}
                  onDelete={handleDeleteDocument}
                  onQuickComplete={handleQuickComplete}
                />
              )}

              {activeSection === 'incoming' && (
                <DocumentListView
                  lang={lang}
                  documents={documents}
                  userRole={userProfile.role}
                  currentUid={userProfile.uid}
                  title={t(lang, 'secIncoming')}
                  subtitle={
                    lang === 'km'
                      ? 'ឯកសារចូលមកកាន់នាយកដ្ឋាន និងការតាមដានចំណារ'
                      : 'Incoming official correspondence received by the department'
                  }
                  fixedFlowFilter="incoming"
                  onAddNew={() => openNewDocModal('incoming')}
                  onEdit={openEditDocModal}
                  onDelete={handleDeleteDocument}
                  onQuickComplete={handleQuickComplete}
                />
              )}

              {activeSection === 'outgoing' && (
                <DocumentListView
                  lang={lang}
                  documents={documents}
                  userRole={userProfile.role}
                  currentUid={userProfile.uid}
                  title={t(lang, 'secOutgoing')}
                  subtitle={
                    lang === 'km'
                      ? 'ឯកសារចេញពីនាយកដ្ឋានទៅកាន់ក្រសួង ឬស្ថាប័នពាក់ព័ន្ធ'
                      : 'Outgoing official letters dispatched from the department'
                  }
                  fixedFlowFilter="outgoing"
                  onAddNew={() => openNewDocModal('outgoing')}
                  onEdit={openEditDocModal}
                  onDelete={handleDeleteDocument}
                  onQuickComplete={handleQuickComplete}
                />
              )}

              {activeSection === 'completed' && (
                <DocumentListView
                  lang={lang}
                  documents={documents}
                  userRole={userProfile.role}
                  currentUid={userProfile.uid}
                  title={t(lang, 'secCompleted')}
                  subtitle={
                    lang === 'km'
                      ? 'លិខិតដែលបានបញ្ចប់នីតិវិធី និងរក្សាទុកជាស្ថាពរ'
                      : 'Completed official documents and finalized records'
                  }
                  fixedStatusFilter="completed"
                  onAddNew={() => openNewDocModal('incoming')}
                  onEdit={openEditDocModal}
                  onDelete={handleDeleteDocument}
                  onQuickComplete={handleQuickComplete}
                />
              )}

              {activeSection === 'tracking' && (
                <DocumentTrackingView
                  lang={lang}
                  documents={documents}
                  userRole={userProfile.role}
                  currentUid={userProfile.uid}
                  onAdvanceStage={handleAdvanceStage}
                />
              )}

              {activeSection === 'sources' && (
                <SourcesManagerView
                  lang={lang}
                  documents={documents}
                  customSources={customSources}
                  userRole={userProfile.role}
                  onAddSource={handleAddSource}
                  onDeleteSource={handleDeleteSource}
                />
              )}

              {activeSection === 'calendar' && (
                <HolidayCalendarView
                  lang={lang}
                  documents={documents}
                  customHolidays={customHolidays}
                  userRole={userProfile.role}
                  onAddHoliday={handleAddHoliday}
                  onDeleteHoliday={handleDeleteHoliday}
                  onQuickAddDocOnDate={(isoDate) => {
                    openNewDocModal('incoming', isoDate);
                  }}
                />
              )}

              {activeSection === 'reports' && (
                <ReportsPrintView
                  lang={lang}
                  documents={documents}
                  customHolidays={customHolidays}
                  settings={settings}
                  currentUserName={userProfile.displayName}
                />
              )}

              {activeSection === 'users' && (
                <UserManagementView
                  lang={lang}
                  users={usersList}
                  currentUser={userProfile}
                />
              )}

              {activeSection === 'audit' && (
                <AuditLogsView lang={lang} logs={auditLogs} />
              )}

              {activeSection === 'settings' && (
                <SystemSettingsView
                  lang={lang}
                  settings={settings}
                  userRole={userProfile.role}
                  onSaveSettings={handleSaveSettings}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Document Modal */}
      <DocumentModal
        open={modalOpen}
        lang={lang}
        initialDoc={editingDoc}
        suggestedRegistryNumber={suggestedRegistryNumber}
        customSources={customSources}
        defaultFlowType={modalDefaultFlow}
        defaultDocDate={modalDefaultDate}
        onClose={() => {
          setModalOpen(false);
          setEditingDoc(null);
          setModalDefaultDate(undefined);
        }}
        onSave={handleSaveDocument}
      />
    </div>
  );
};
