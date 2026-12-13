import React, { useState } from 'react';
import { UserPlus, Trash2, Shield, AlertCircle } from 'lucide-react';
import { createUserWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, updateDoc, deleteDoc, addDoc, collection } from 'firebase/firestore';
import { db, getSecondaryAuth, handleFirestoreError, OperationType } from '../firebase';
import { Language, UserProfile, UserRole } from '../types';
import { getRoleLabel, t } from '../i18n';

interface UserManagementViewProps {
  lang: Language;
  users: UserProfile[];
  currentUser: UserProfile;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  lang,
  users,
  currentUser,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [department, setDepartment] = useState(
    lang === 'km' ? 'នាយកដ្ឋានរដ្ឋបាល និងបុគ្គលិក' : 'Dept. of Administration & Personnel'
  );
  const [position, setPosition] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isSuperAdmin = currentUser.role === 'super_admin';

  if (!isSuperAdmin) {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center">
        <Shield className="w-8 h-8 text-[#EA580C] mx-auto mb-3" />
        <h2 className="text-lg font-bold text-stone-900">
          {lang === 'km'
            ? 'សិទ្ធិគ្រប់គ្រងគណនីត្រូវបានរឹតត្បិតសម្រាប់តែ Super Admin'
            : 'Account Management is Restricted to Super Admin'}
        </h2>
        <p className="text-sm text-stone-500 mt-1">
          {lang === 'km'
            ? 'មានតែ Super Admin ប៉ុណ្ណោះដែលអាចបង្កើត ឬលុបគណនី Admin និង Manager បាន។'
            : 'Only Super Admin can create, modify roles, or delete Admin and Manager accounts.'}
        </p>
      </div>
    );
  }

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setCreating(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = displayName.trim().slice(0, 120) || cleanEmail.split('@')[0];
      const secondaryAuth = getSecondaryAuth();
      const cred = await createUserWithEmailAndPassword(
        secondaryAuth,
        cleanEmail,
        password
      );
      await updateProfile(cred.user, { displayName: cleanName });
      const newUid = cred.user.uid;
      await signOut(secondaryAuth);

      try {
        await setDoc(doc(db, 'users', newUid), {
          uid: newUid,
          email: cleanEmail.slice(0, 200),
          displayName: cleanName,
          role,
          department: department.trim().slice(0, 120),
          position: position.trim().slice(0, 120),
          status: 'active',
          createdBy: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${newUid}`);
      }

      try {
        await addDoc(collection(db, 'auditLogs'), {
          actorId: currentUser.uid,
          actorEmail: currentUser.email,
          actorName: currentUser.displayName,
          actorRole: currentUser.role,
          action: 'create_user',
          targetId: newUid,
          targetLabel: `${cleanName} (${cleanEmail})`.slice(0, 300),
          details: `Created ${role} account`,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'auditLogs');
      }

      setFeedback({
        type: 'ok',
        text:
          lang === 'km'
            ? `បានបង្កើតគណនី ${cleanEmail} (${role}) ដោយជោគជ័យ!`
            : `Created account ${cleanEmail} (${role}) successfully.`,
      });
      setEmail('');
      setPassword('');
      setDisplayName('');
      setPosition('');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setFeedback({
          type: 'err',
          text:
            lang === 'km'
              ? 'សូមបើក Email/Password Sign-in នៅក្នុង Firebase Console → Authentication → Sign-in method ជាមុនសិន។'
              : 'Please enable Email/Password provider in Firebase Console → Authentication → Sign-in method first.',
        });
      } else if (code === 'auth/email-already-in-use') {
        setFeedback({
          type: 'err',
          text:
            lang === 'km'
              ? 'អ៊ីមែលនេះមានគណនីរួចហើយនៅក្នុង Firebase Authentication។'
              : 'This email is already registered in Firebase Authentication.',
        });
      } else if (code === 'auth/weak-password') {
        setFeedback({
          type: 'err',
          text:
            lang === 'km'
              ? 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ។'
              : 'Password must be at least 6 characters.',
        });
      } else {
        setFeedback({
          type: 'err',
          text: (err as Error)?.message || 'Failed to create account.',
        });
      }
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (target: UserProfile, nextRole: UserRole) => {
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      await addDoc(collection(db, 'auditLogs'), {
        actorId: currentUser.uid,
        actorEmail: currentUser.email,
        actorName: currentUser.displayName,
        actorRole: currentUser.role,
        action: 'update_role',
        targetId: target.uid,
        targetLabel: `${target.displayName} (${target.email})`.slice(0, 300),
        details: `Changed role from ${target.role} to ${nextRole}`,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
      } catch (wrappedErr) {
        setFeedback({
          type: 'err',
          text: (wrappedErr as Error).message,
        });
      }
    }
  };

  const handleDeleteUser = async (target: UserProfile) => {
    if (target.uid === currentUser.uid) return;
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'users', target.uid));
      await addDoc(collection(db, 'auditLogs'), {
        actorId: currentUser.uid,
        actorEmail: currentUser.email,
        actorName: currentUser.displayName,
        actorRole: currentUser.role,
        action: 'delete_user',
        targetId: target.uid,
        targetLabel: `${target.displayName} (${target.email})`.slice(0, 300),
        details: `Deleted ${target.role} profile`,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `users/${target.uid}`);
      } catch (wrappedErr) {
        setFeedback({
          type: 'err',
          text: (wrappedErr as Error).message,
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
          {t(lang, 'secUsers')}
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          {lang === 'km'
            ? 'Super Admin អាចបង្កើត លុប និងកំណត់តួនាទីគណនី Admin, Manager និងមន្ត្រី'
            : 'Super Admin can provision, manage roles, or remove Admin, Manager, and Officer accounts'}
        </p>
      </div>

      {/* Create Account Form */}
      <form
        onSubmit={handleCreateAccount}
        className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-[#EA580C]" />
          <span>
            {lang === 'km' ? 'បង្កើតគណនី Admin / Manager / មន្ត្រីថ្មី' : 'Create Admin / Manager / Officer Account'}
          </span>
        </h2>

        {feedback && (
          <div
            className={`p-3 rounded-xl text-xs sm:text-sm flex items-start gap-2 ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="break-words">{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {t(lang, 'displayNameLabel')} *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {t(lang, 'emailLabel')} *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mcs.gov.kh"
              className="w-full px-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {t(lang, 'passwordLabel')} *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {lang === 'km' ? 'កម្រិតតួនាទី (Role)' : 'Role'} *
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            >
              <option value="admin">{getRoleLabel(lang, 'admin')}</option>
              <option value="manager">{getRoleLabel(lang, 'manager')}</option>
              <option value="user">{getRoleLabel(lang, 'user')}</option>
              <option value="super_admin">{getRoleLabel(lang, 'super_admin')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {t(lang, 'departmentLabel')}
            </label>
            <input
              type="text"
              maxLength={120}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {t(lang, 'positionLabel')}
            </label>
            <input
              type="text"
              maxLength={120}
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder={lang === 'km' ? 'ឧ. អនុប្រធានការិយាល័យ' : 'e.g. Deputy Chief'}
              className="w-full px-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>
              {creating
                ? lang === 'km'
                  ? 'កំពុងបង្កើត...'
                  : 'Creating...'
                : lang === 'km'
                ? 'បង្កើតគណនី'
                : 'Create Account'}
            </span>
          </button>
        </div>
      </form>

      {/* Accounts Table */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-stone-600">
                <th className="py-3 px-4">{t(lang, 'displayNameLabel')}</th>
                <th className="py-3 px-4">{t(lang, 'emailLabel')}</th>
                <th className="py-3 px-4">{t(lang, 'departmentLabel')}</th>
                <th className="py-3 px-4">{lang === 'km' ? 'តួនាទី' : 'Role'}</th>
                <th className="py-3 px-4 text-right">{t(lang, 'actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {users.map((u) => {
                const isSelf = u.uid === currentUser.uid;
                return (
                  <tr key={u.uid} className="hover:bg-stone-50/60">
                    <td className="py-3 px-4 font-medium text-stone-900">
                      {u.displayName}
                      {isSelf && (
                        <span className="ml-2 text-xs text-[#C2410C] font-semibold">
                          ({lang === 'km' ? 'អ្នក' : 'You'})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-stone-600">
                      {u.email}
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-600">
                      {u.department || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) => void handleRoleChange(u, e.target.value as UserRole)}
                        className="px-2.5 py-1.5 text-xs font-medium bg-stone-50 border border-stone-200 rounded-lg disabled:opacity-70"
                      >
                        <option value="super_admin">{getRoleLabel(lang, 'super_admin')}</option>
                        <option value="admin">{getRoleLabel(lang, 'admin')}</option>
                        <option value="manager">{getRoleLabel(lang, 'manager')}</option>
                        <option value="user">{getRoleLabel(lang, 'user')}</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteUser(u)}
                          title={t(lang, 'delete')}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
