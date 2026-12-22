import { useEffect, useState } from 'react';
import { MailPlus, Trash2, UserPlus, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import type { OrgInvitation, OrgMember, UserRole } from '@/types/api';

export function UsersPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [invitations, setInvitations] = useState<OrgInvitation[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('ORG_ADMIN');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isAdmin =
    user?.role === 'ORG_ADMIN' || user?.role === 'SUPER_ADMIN';

  const loadData = () => {
    api.listMembers().then(setMembers);
    if (isAdmin) {
      api.listInvitations().then(setInvitations).catch(() => {});
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSending(true);
    try {
      const inv = await api.inviteMember(inviteEmail.trim(), inviteRole);
      setMessage(
        `Invitation sent via SMTP to ${inv.email} (Token: ${inv.token})`,
      );
      setInviteEmail('');
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send invite');
    } finally {
      setSending(false);
    }
  };

  const handleRoleChange = async (memberId: number, role: UserRole) => {
    setError(null);
    try {
      await api.updateMemberRole(memberId, role);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role');
    }
  };

  const handleRemove = async (memberId: number) => {
    setError(null);
    try {
      await api.removeMember(memberId);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove member');
    }
  };

  const handleRevokeInvite = async (id: number) => {
    await api.revokeInvitation(id);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Manage Users &amp; Admin Invitations
        </h1>
        <p className="text-sm text-slate-500">
          Invite fellow Org Admins, Developers, and Viewers. Invited users join
          automatically when signing in with Google SSO.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 break-all">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {isAdmin && (
        <form
          onSubmit={handleInvite}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <UserPlus className="h-4 w-4 text-indigo-600" />
            Invite Team Member or Co-Admin
          </h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              placeholder="colleague@company.in"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as UserRole)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-indigo-500 focus:outline-none"
            >
              <option value="ORG_ADMIN">ORG_ADMIN</option>
              <option value="DEVELOPER">DEVELOPER</option>
              <option value="VIEWER">VIEWER</option>
            </select>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <MailPlus className="h-4 w-4" />
              <span>{sending ? 'Sending...' : 'Send Invite'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Members Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Users className="h-4 w-4 text-indigo-600" />
          Organization Members ({members.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 font-semibold">Member</th>
                <th className="pb-2.5 font-semibold">Email</th>
                <th className="pb-2.5 font-semibold">Role</th>
                <th className="pb-2.5 font-semibold">Last Login</th>
                {isAdmin && (
                  <th className="pb-2.5 font-semibold text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="py-3 font-semibold text-slate-900">
                    {m.fullName}
                  </td>
                  <td className="py-3 text-slate-600">{m.email}</td>
                  <td className="py-3">
                    {isAdmin &&
                    m.id !== user?.id &&
                    m.role !== 'SUPER_ADMIN' ? (
                      <select
                        value={m.role}
                        onChange={(e) =>
                          handleRoleChange(m.id, e.target.value as UserRole)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="ORG_ADMIN">ORG_ADMIN</option>
                        <option value="DEVELOPER">DEVELOPER</option>
                        <option value="VIEWER">VIEWER</option>
                      </select>
                    ) : (
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {m.role}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-slate-500">
                    {m.lastLoginAt
                      ? new Date(m.lastLoginAt).toLocaleString()
                      : 'Never'}
                  </td>
                  {isAdmin && (
                    <td className="py-3 text-right">
                      {m.id !== user?.id && m.role !== 'SUPER_ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleRemove(m.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invitations */}
      {isAdmin && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Sent Invitations ({invitations.length})
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 font-semibold">Email</th>
                  <th className="pb-2.5 font-semibold">Role</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                  <th className="pb-2.5 font-semibold">Expires</th>
                  <th className="pb-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invitations.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-3 font-medium text-slate-800">
                      {inv.email}
                    </td>
                    <td className="py-3 font-mono text-slate-600">{inv.role}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          inv.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700'
                            : inv.status === 'ACCEPTED'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(inv.expiresAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right">
                      {inv.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => handleRevokeInvite(inv.id)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {invitations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400">
                      No invitations sent yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
