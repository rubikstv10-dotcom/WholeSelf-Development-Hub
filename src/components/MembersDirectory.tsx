import React, { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  AlertCircle,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';

interface MemberRecord {
  uid: string;
  displayName: string;
  email: string;
  role: string;
  siteUrl?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

const ADMIN_EMAIL = 'thejadeknight10@gmail.com';

function formatTimestamp(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(ts.toDate());
}

export const MembersDirectory: React.FC = () => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteMember, setConfirmDeleteMember] =
    useState<MemberRecord | null>(null);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const isAdmin =
    Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  const loadMembers = useCallback(async () => {
    if (!authReady || !user) return;
    setLoading(true);
    setError(null);

    try {
      if (isAdmin) {
        const q = query(
          collection(db, 'users'),
          orderBy('createdAt', 'desc'),
          limit(50)
        );
        const snap = await getDocs(q).catch((err) =>
          handleFirestoreError(err, OperationType.LIST, 'users')
        );
        setMembers(
          snap.docs.map((d) => ({
            ...(d.data() as MemberRecord),
            uid: d.id,
          }))
        );
      } else {
        const snap = await getDoc(doc(db, 'users', user.uid)).catch((err) =>
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`)
        );
        if (snap.exists()) {
          setMembers([
            { ...(snap.data() as MemberRecord), uid: snap.id },
          ]);
        } else {
          setMembers([]);
        }
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load saved accounts from Firestore.'
      );
    } finally {
      setLoading(false);
    }
  }, [authReady, isAdmin, user]);

  useEffect(() => {
    if (authReady && user) {
      loadMembers();
    } else if (authReady && !user) {
      setMembers([]);
    }
  }, [authReady, user, loadMembers]);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not sign in with Google.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setMembers([]);
  };

  const handleDeleteRecord = async () => {
    if (!confirmDeleteMember || !isAdmin) return;
    const target = confirmDeleteMember;
    setDeletingUid(target.uid);
    try {
      await deleteDoc(doc(db, 'users', target.uid)).catch((err) =>
        handleFirestoreError(err, OperationType.DELETE, `users/${target.uid}`)
      );
      setMembers((prev) => prev.filter((item) => item.uid !== target.uid));
      setConfirmDeleteMember(null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to remove member record.'
      );
    } finally {
      setDeletingUid(null);
    }
  };

  if (!authReady) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center text-sm text-slate-500">
        Checking account session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-1 p-6 sm:p-10 flex items-center justify-center">
        <div className="max-w-md w-full text-center space-y-5">
          <div className="mx-auto h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              View Saved Website Accounts
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with your Google admin account ({ADMIN_EMAIL}) to inspect visitor accounts created through your Google Sites sign-up form.
            </p>
          </div>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 text-left"
            >
              {error}
            </div>
          )}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authLoading}
            className="h-10 px-5 inline-flex items-center justify-center gap-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{authLoading ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Saved Accounts in Google Firestore
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Signed in as <span className="font-medium text-slate-700">{user.email}</span>
            {!isAdmin && ' · Showing your own account record only'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadMembers}
            disabled={loading}
            className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
        >
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-12 px-4 flex items-center justify-between animate-pulse">
              <div className="h-3.5 w-40 bg-slate-200 rounded" />
              <div className="h-3 w-32 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="border border-slate-200 rounded-xl py-14 px-6 text-center space-y-2">
          <p className="font-display text-sm font-semibold text-slate-900">
            No visitor accounts saved yet
          </p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Try creating an account in the <strong>Live Preview</strong> tab (or on your published Google Site) to see it appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile stacked member list */}
          <div className="sm:hidden divide-y divide-slate-200 border border-slate-200 rounded-xl">
            {members.map((member) => (
              <div key={member.uid} className="p-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {member.displayName}
                  </p>
                  <p className="text-xs font-mono text-slate-600 truncate">
                    {member.email}
                  </p>
                  <p className="text-[11px] font-mono tabular-nums text-slate-500">
                    Signed up {formatTimestamp(member.createdAt)}
                  </p>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteMember(member)}
                    aria-label={`Remove ${member.email}`}
                    className="p-2 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Desktop member table */}
          <div className="hidden sm:block border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pl-4 pr-3 font-medium">Name</th>
                  <th className="py-2.5 px-3 font-medium">Email</th>
                  <th className="py-2.5 px-3 font-medium">Signed Up</th>
                  <th className="py-2.5 px-3 font-medium hidden md:table-cell">Last Sign-In</th>
                  {isAdmin && <th className="py-2.5 pl-3 pr-4 text-right font-medium">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {members.map((member) => (
                  <tr key={member.uid} className="h-11 hover:bg-slate-50">
                    <td className="py-2 pl-4 pr-3 font-medium text-slate-900 whitespace-nowrap">
                      {member.displayName}
                    </td>
                    <td className="py-2 px-3 text-slate-600 font-mono">{member.email}</td>
                    <td className="py-2 px-3 text-slate-500 font-mono tabular-nums whitespace-nowrap">
                      {formatTimestamp(member.createdAt)}
                    </td>
                    <td className="py-2 px-3 text-slate-500 font-mono tabular-nums hidden md:table-cell whitespace-nowrap">
                      {formatTimestamp(member.updatedAt)}
                    </td>
                    {isAdmin && (
                      <td className="py-2 pl-3 pr-4 text-right">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteMember(member)}
                          aria-label={`Remove ${member.email}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {confirmDeleteMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-member-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          onClick={() => setConfirmDeleteMember(null)}
        >
          <div
            className="max-w-sm w-full bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="delete-member-title" className="font-display text-base font-semibold text-slate-900">
              Remove saved profile record?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This removes <strong className="text-slate-900">{confirmDeleteMember.email}</strong> from your Firestore directory. Note: to disable their Firebase Auth login credentials as well, delete the user in Firebase Console Authentication.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMember(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteRecord}
                disabled={deletingUid === confirmDeleteMember.uid}
                className="px-3.5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer disabled:opacity-60"
              >
                {deletingUid === confirmDeleteMember.uid ? 'Removing...' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
