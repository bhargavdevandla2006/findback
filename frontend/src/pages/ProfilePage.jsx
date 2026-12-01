import { useState } from 'react';
import { KeyRound, Save, UserCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { changeUserPassword } from '../services/authService';
import { getApiErrorMessage } from '../services/api';
import { capitalize, formatShortDate } from '../utilities/formatters';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    department_or_community: user?.department_or_community || '',
  });
  const [profileStatus, setProfileStatus] = useState({ type: '', message: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordStatus, setPasswordStatus] = useState({ type: '', message: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileStatus({ type: '', message: '' });
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      setProfileStatus({ type: 'success', message: 'Profile saved successfully.' });
    } catch (err) {
      setProfileStatus({ type: 'error', message: getApiErrorMessage(err) });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordStatus({ type: '', message: '' });

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await changeUserPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordStatus({ type: 'success', message: res.message || 'Password updated.' });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      setPasswordStatus({ type: 'error', message: getApiErrorMessage(err) });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <DashboardLayout title="Profile & Security">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Account summary */}
        <div className="surface-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-lg font-extrabold text-white">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold text-navy-900">{user?.full_name}</h2>
                <Badge tone="found">{capitalize(user?.role)}</Badge>
              </div>
              <p className="text-sm text-slate-600">{user?.email}</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Member since {formatShortDate(user?.created_at)}
              </p>
            </div>
          </div>
          <Badge tone="returned">
            <UserCheck className="h-3.5 w-3.5" />
            Active Account
          </Badge>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Edit profile form */}
          <form onSubmit={handleProfileSubmit} className="surface-card p-6 space-y-4">
            <h3 className="text-base font-bold text-navy-900">Personal Information</h3>
            <Alert type={profileStatus.type} message={profileStatus.message} />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileForm.full_name}
                onChange={(e) => setProfileForm((p) => ({ ...p, full_name: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Department / Community
              </label>
              <input
                type="text"
                value={profileForm.department_or_community}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, department_or_community: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Phone Number
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <Button type="submit" variant="primary" disabled={savingProfile}>
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>

          {/* Change password form */}
          <form onSubmit={handlePasswordSubmit} className="surface-card p-6 space-y-4">
            <h3 className="text-base font-bold text-navy-900">Change Password</h3>
            <Alert type={passwordStatus.type} message={passwordStatus.message} />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Current Password
              </label>
              <input
                type="password"
                required
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                placeholder="Min 8 chars, letter + number"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={passwordForm.confirmNewPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, confirmNewPassword: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <Button type="submit" variant="secondary" disabled={savingPassword}>
              <KeyRound className="h-4 w-4" />
              {savingPassword ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
