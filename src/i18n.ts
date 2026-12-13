import { Language, DocumentStatus, UserRole } from './types';

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  km: {
    brandName: 'MCS DocFlow',
    ministryFull: 'ក្រសួងមុខងារសាធារណៈ',
    departmentDefault: 'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក',
    navCapabilities: 'មុខងារសំខាន់ៗ',
    navWorkflow: 'លំហូរការងារ',
    navCalendar: 'ប្រតិទិនថ្ងៃបុណ្យ',
    navReports: 'របាយការណ៍',
    signIn: 'ចូលប្រើប្រាស់',
    signOut: 'ចាកចេញ',
    heroHeadline: 'គ្រប់គ្រងចរន្តឯកសារនៅក្នុងនាយកដ្ឋាន នៃក្រសួងមុខងារសាធារណៈ',
    heroDescription:
      'ប្រព័ន្ធឌីជីថលសម្រាប់ចុះបញ្ជី តាមដានស្ថានភាពឯកសារចេញចូល គណនាថ្ងៃធ្វើការជាមួយថ្ងៃបុណ្យជាតិក្នុងប្រតិទិន និងបោះពុម្ពរបាយការណ៍ប្រចាំសប្តាហ៍ ប្រចាំខែ ត្រីមាស ឆមាស ណព្វមាស និងប្រចាំឆ្នាំ ប្រកបដោយសុវត្ថិភាព និងតម្លាភាព។',
    heroCta: 'គ្រប់គ្រងចរន្តឯកសារនៅក្នុងនាយកដ្ឋាន',
    heroSecondary: 'ស្វែងយល់ពីលំហូរការងារ',

    // Auth page
    authTitle: 'ចូលប្រើប្រាស់ប្រព័ន្ធគ្រប់គ្រងចរន្តឯកសារ',
    authSubtitle: 'នាយកដ្ឋាន នៃក្រសួងមុខងារសាធារណៈ',
    emailLabel: 'អ៊ីមែល (Email)',
    passwordLabel: 'ពាក្យសម្ងាត់ (Password)',
    displayNameLabel: 'ឈ្មោះពេញ',
    departmentLabel: 'នាយកដ្ឋាន / ការិយាល័យ',
    positionLabel: 'តួនាទី',
    signInBtn: 'ចូលប្រើប្រាស់',
    createAccountTab: 'បង្កើតគណនីថ្មី',
    signInTab: 'ចូលប្រើប្រាស់',
    createAccountBtn: 'ចុះឈ្មោះគណនីថ្មី',
    orContinueWith: 'ឬ បន្តជាមួយ',
    googleSignInBtn: 'ចូលប្រើប្រាស់តាមរយៈ Google',
    backToHome: 'ត្រឡប់ទៅទំព័រដើម',

    // Sidebar & Sections
    secOverview: 'ផ្ទាំងគ្រប់គ្រង',
    secRegister: 'ទម្រង់ចុះបញ្ជីឯកសារចេញចូល',
    secAllDocs: 'ឯកសារសរុប',
    secIncoming: 'ឯកសារចូល',
    secOutgoing: 'ឯកសារចេញ',
    secCompleted: 'បានបញ្ចប់លិខិត',
    secTracking: 'តាមដានឯកសារ',
    secSources: 'ប្រភពឯកសារ',
    secCalendar: 'ប្រតិទិន និងថ្ងៃបុណ្យ',
    secReports: 'របាយការណ៍ និងបោះពុម្ព',
    secUsers: 'គ្រប់គ្រងគណនីអ្នកប្រើ',
    secAudit: 'កំណត់ត្រាសវនកម្ម',
    secSettings: 'ការកំណត់ប្រព័ន្ធ',

    // Document fields
    registryNumber: 'លេខបញ្ជីឯកសារ',
    letterNumber: 'លេខលិខិត',
    flowType: 'ប្រភេទចេញចូល',
    incoming: 'ឯកសារចូល',
    outgoing: 'ឯកសារចេញ',
    category: 'ប្រភេទឯកសារ',
    docTitle: 'កម្មវត្ថុ / ចំណងជើងលិខិត',
    source: 'ប្រភពឯកសារ',
    status: 'ស្ថានភាពឯកសារ',
    docDate: 'កាលបរិច្ឆេទចុះបញ្ជី',
    dueDate: 'កាលបរិច្ឆេទផុតកំណត់',
    completedDate: 'កាលបរិច្ឆេទបញ្ចប់',
    assignedTo: 'អ្នកទទួលបន្ទុក',
    notes: 'កំណត់ចំណាំ / ទីតាំងរក្សាទុក',
    trackingStep: 'ជំហានតាមដាន',
    actions: 'សកម្មភាព',
    save: 'រក្សាទុក',
    cancel: 'បោះបង់',
    edit: 'កែប្រែ',
    delete: 'លុប',
    view: 'មើលលម្អិត',
    searchPlaceholder: 'ស្វែងរកតាមលេខលិខិត លេខបញ្ជី កម្មវត្ថុ ឬប្រភព...',
    addNewDoc: 'ចុះបញ្ជីឯកសារថ្មី',
    updateDoc: 'កែប្រែព័ត៌មានឯកសារ',
    myDataScope: 'ឯកសាររបស់ខ្ញុំ',
    allDeptScope: 'ឯកសារនាយកដ្ឋានទាំងអស់',
    noData: 'មិនទាន់មានទិន្នន័យឯកសារនៅឡើយទេ',
    noDataSub: 'សូមចុចប៊ូតុង "ចុះបញ្ជីឯកសារថ្មី" ដើម្បីចាប់ផ្តើមកត់ត្រាចរន្តឯកសារ។',

    // Status labels
    status_received: 'បានទទួល',
    status_processing: 'កំពុងដំណើរការ',
    status_reviewing: 'កំពុងពិនិត្យសម្រេច',
    status_completed: 'បានបញ្ចប់លិខិត',
    status_archived: 'រក្សាទុកក្នុងបណ្ណសារ',

    // Roles
    role_super_admin: 'Super Admin (អ្នកគ្រប់គ្រងជាន់ខ្ពស់)',
    role_admin: 'Admin (អ្នកគ្រប់គ្រងប្រព័ន្ធ)',
    role_manager: 'Manager (អ្នកត្រួតពិនិត្យ)',
    role_user: 'មន្ត្រីប្រើប្រាស់ទូទៅ',

    // Reports
    weeklyReport: 'ប្រចាំសប្តាហ៍',
    monthlyReport: 'ប្រចាំខែ',
    quarterlyReport: 'ត្រីមាស',
    semesterReport: 'ឆមាស',
    nineMonthReport: 'ណព្វមាស',
    annualReport: 'ប្រចាំឆ្នាំ',
    printReport: 'បោះពុម្ពរបាយការណ៍',
    exportCsv: 'ទាញយក CSV',
    workingDays: 'ថ្ងៃធ្វើការ',
    holidaysCount: 'ថ្ងៃបុណ្យជាតិ',
    weekendsCount: 'ថ្ងៃសៅរ៍-អាទិត្យ',
    totalDocs: 'ឯកសារសរុប',
    completionRate: 'អត្រាបញ្ចប់លិខិត',
  },
  en: {
    brandName: 'MCS DocFlow',
    ministryFull: 'Ministry of Civil Service',
    departmentDefault: 'Department of Administration & Personnel',
    navCapabilities: 'Capabilities',
    navWorkflow: 'Workflow',
    navCalendar: 'Holidays',
    navReports: 'Reports',
    signIn: 'Sign in',
    signOut: 'Sign out',
    heroHeadline: 'Department Document Flow Management — Ministry of Civil Service',
    heroDescription:
      'A structured digital registry for incoming and outgoing correspondence, status tracking, Cambodian holiday-aware weekly calendars, and printable periodic reports across every department tier.',
    heroCta: 'Manage Department Document Flow',
    heroSecondary: 'Explore Workflow',

    // Auth page
    authTitle: 'Sign in to Document Flow Workspace',
    authSubtitle: 'Department of the Ministry of Civil Service',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    displayNameLabel: 'Full Name',
    departmentLabel: 'Department / Office',
    positionLabel: 'Position / Title',
    signInBtn: 'Sign in',
    createAccountTab: 'Create Account',
    signInTab: 'Sign in',
    createAccountBtn: 'Create Account',
    orContinueWith: 'Or continue with',
    googleSignInBtn: 'Continue with Google',
    backToHome: 'Back to Home',

    // Sidebar & Sections
    secOverview: 'Dashboard',
    secRegister: 'Document Registration',
    secAllDocs: 'All Documents',
    secIncoming: 'Incoming Documents',
    secOutgoing: 'Outgoing Documents',
    secCompleted: 'Completed Letters',
    secTracking: 'Document Tracking',
    secSources: 'Document Sources',
    secCalendar: 'Holiday Calendar',
    secReports: 'Reports & Print',
    secUsers: 'Account Management',
    secAudit: 'Audit Logs',
    secSettings: 'System Settings',

    // Document fields
    registryNumber: 'Registry Number',
    letterNumber: 'Letter Number',
    flowType: 'Flow Type',
    incoming: 'Incoming',
    outgoing: 'Outgoing',
    category: 'Document Category',
    docTitle: 'Subject / Document Title',
    source: 'Document Source',
    status: 'Document Status',
    docDate: 'Registration Date',
    dueDate: 'Due Date',
    completedDate: 'Completed Date',
    assignedTo: 'Assigned Officer',
    notes: 'Notes / Archive Shelf',
    trackingStep: 'Tracking Stage',
    actions: 'Actions',
    save: 'Save Document',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    view: 'Details',
    searchPlaceholder: 'Search by letter no., registry no., subject, or source...',
    addNewDoc: 'Register Document',
    updateDoc: 'Update Document',
    myDataScope: 'My Documents',
    allDeptScope: 'All Department Documents',
    noData: 'No documents recorded yet',
    noDataSub: 'Register your first incoming or outgoing letter to see live metrics.',

    // Status labels
    status_received: 'Received',
    status_processing: 'Processing',
    status_reviewing: 'Under Review',
    status_completed: 'Completed',
    status_archived: 'Archived',

    // Roles
    role_super_admin: 'Super Admin',
    role_admin: 'Admin',
    role_manager: 'Manager (Supervised)',
    role_user: 'Department Officer',

    // Reports
    weeklyReport: 'Weekly',
    monthlyReport: 'Monthly',
    quarterlyReport: 'Quarterly',
    semesterReport: 'Semi-Annual',
    nineMonthReport: '9-Month',
    annualReport: 'Annual',
    printReport: 'Print Report',
    exportCsv: 'Export CSV',
    workingDays: 'Working Days',
    holidaysCount: 'Public Holidays',
    weekendsCount: 'Weekends',
    totalDocs: 'Total Documents',
    completionRate: 'Completion Rate',
  },
};

export function t(lang: Language, key: string): string {
  return TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? key;
}

export function getStatusLabel(lang: Language, status: DocumentStatus): string {
  return t(lang, `status_${status}`);
}

export function getRoleLabel(lang: Language, role: UserRole): string {
  return t(lang, `role_${role}`);
}

export const DOCUMENT_CATEGORIES = [
  { value: 'official_letter', km: 'លិខិតរដ្ឋបាល', en: 'Official Letter' },
  { value: 'decision', km: 'សេចក្តីសម្រេច', en: 'Decision' },
  { value: 'prakas', km: 'ប្រកាស', en: 'Prakas / Proclamation' },
  { value: 'circular', km: 'សារាចរណែនាំ', en: 'Circular' },
  { value: 'report', km: 'របាយការណ៍', en: 'Report' },
  { value: 'minutes', km: 'កំណត់ហេតុ', en: 'Meeting Minutes' },
  { value: 'invitation', km: 'លិខិតអញ្ជើញ', en: 'Invitation Letter' },
  { value: 'mission_order', km: 'លិខិតបញ្ជាបេសកកម្ម', en: 'Mission Order' },
  { value: 'other', km: 'ឯកសារផ្សេងៗ', en: 'Other' },
];

export const DEFAULT_SOURCES = [
  { code: 'OCM', km: 'ទីស្តីការគណៈរដ្ឋមន្ត្រី', en: 'Office of the Council of Ministers', category: 'ministry' as const },
  { code: 'MCS-CAB', km: 'ខុទ្ទកាល័យរដ្ឋមន្ត្រី ក្រសួងមុខងារសាធារណៈ', en: 'Cabinet of the Minister of Civil Service', category: 'department' as const },
  { code: 'MCS-GDA', km: 'អគ្គនាយកដ្ឋានរដ្ឋបាល និងហិរញ្ញវត្ថុ', en: 'General Dept. of Administration & Finance', category: 'department' as const },
  { code: 'MCS-GDP', km: 'អគ្គនាយកដ្ឋានគ្រប់គ្រងមន្ត្រីរាជការ', en: 'General Dept. of Civil Servant Management', category: 'department' as const },
  { code: 'MCS-GDR', km: 'អគ្គនាយកដ្ឋានកំណែទម្រង់រដ្ឋបាលសាធារណៈ', en: 'General Dept. of Public Admin Reform', category: 'department' as const },
  { code: 'MEF', km: 'ក្រសួងសេដ្ឋកិច្ច និងហិរញ្ញវត្ថុ', en: 'Ministry of Economy and Finance', category: 'ministry' as const },
  { code: 'MOI', km: 'ក្រសួងមហាផ្ទៃ', en: 'Ministry of Interior', category: 'ministry' as const },
  { code: 'PROV-MCS', km: 'មន្ទីរមុខងារសាធារណៈរាជធានី-ខេត្ត', en: 'Provincial Dept. of Civil Service', category: 'provincial' as const },
];

export const TRACKING_STAGES = [
  { step: 1, km: 'ទទួល / រៀបចំលិខិត', en: 'Received / Drafted' },
  { step: 2, km: 'ចុះលេខបញ្ជីឯកសារ', en: 'Registered in Ledger' },
  { step: 3, km: 'ដាក់ជូនថ្នាក់ដឹកនាំពិនិត្យ', en: 'Executive Review' },
  { step: 4, km: 'ចាត់ចែងអនុវត្តតាមផ្នែក', en: 'Assigned & Processing' },
  { step: 5, km: 'បានបញ្ចប់លិខិតជាស្ថាពរ', en: 'Completed & Filed' },
];
