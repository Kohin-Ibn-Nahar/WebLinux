
import { useEffect, useMemo, useState } from 'react';
import {
  UserRound,
  Mail,
  CalendarDays,
  User,
  Phone,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  Globe,
  FileText,
  Save,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  LoaderCircle,
  Sparkles
} from 'lucide-react';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';

const emptyProfile = {
  fullName: '',
  age: '',
  phone: '',
  occupation: '',
  institution: '',
  location: '',
  bio: '',
  website: ''
};

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [email, setEmail] = useState(user?.email || '');
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ t: '', bad: false });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState({
    t: '',
    bad: false
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const r = await api.get('/users/me');
        const data = r.data.data;

        setEmail(data.email || '');
        setProfile({
          ...emptyProfile,
          ...(data.profile || {}),
          age: data.profile?.age ?? ''
        });
      } catch (e) {
        setMsg({
          t: errMsg(e),
          bad: true
        });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleProfileChange = (field, value) => {
    setProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const save = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMsg({ t: '', bad: false });

    try {
      const emailResponse = await api.put('/users/me', { email });

      const profileResponse = await api.patch('/users/profile', {
        ...profile,
        age: profile.age === '' ? null : Number(profile.age)
      });

      setEmail(emailResponse.data.data.email);

      setUser({
        ...user,
        email: emailResponse.data.data.email
      });

      setProfile({
        ...emptyProfile,
        ...(profileResponse.data.data.profile || {}),
        age: profileResponse.data.data.profile?.age ?? ''
      });

      setMsg({
        t: 'Your profile has been saved successfully!',
        bad: false
      });
    } catch (e) {
      setMsg({
        t: errMsg(e),
        bad: true
      });
    } finally {
      setSaving(false);
    }
  };
    const updatePassword = async (e) => {
    e.preventDefault();

    setPasswordSaving(true);
    setPasswordMsg({ t: '', bad: false });

    try {
      const response = await api.patch('/users/password', passwordData);

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      setPasswordMsg({
        t: response.data.message || 'Password updated successfully!',
        bad: false
      });
    } catch (e) {
      setPasswordMsg({
        t: errMsg(e),
        bad: true
      });
    } finally {
      setPasswordSaving(false);
    }
  };
  const completion = useMemo(() => {
    const fields = [
      email,
      profile.fullName,
      profile.age,
      profile.phone,
      profile.occupation,
      profile.institution,
      profile.location,
      profile.website,
      profile.bio
    ];

    const completed = fields.filter(
      value => String(value ?? '').trim() !== ''
    ).length;

    return Math.round((completed / fields.length) * 100);
  }, [email, profile]);

  const initials = (profile.fullName || user?.username || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('');

  const inputClass = 'input mt-1';

  const labelClass =
    'block text-sm font-medium text-slate-700 dark:text-slate-200';

  const sectionClass =
    'rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6';

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-gradient-to-r from-cyan-700 via-blue-700 to-indigo-800 p-7 text-white">
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="mt-2 text-sm text-blue-100">
            Loading your account information...
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
          <LoaderCircle size={18} className="mr-2 inline animate-spin" />
          Loading your profile...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-8">

      {/* Profile Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-700 via-blue-700 to-indigo-800 p-5 text-white shadow-lg sm:p-7">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-3xl font-bold shadow-sm">
            {initials || 'U'}
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-cyan-100">
              <UserRound size={16} />
              Personal Account
              <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-xs">
                Profile
              </span>
            </div>

            <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">
              {profile.fullName || user?.username || 'My Profile'}
            </h1>

            <p className="mt-1 break-all text-sm text-blue-100">
              {email}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-blue-100">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1">
                <ShieldCheck size={13} />
                WebLinux Member
              </span>

              {profile.occupation && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1">
                  <BriefcaseBusiness size={13} />
                  {profile.occupation}
                </span>
              )}
            </div>
          </div>

          <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 sm:flex">
            <UserRound size={34} strokeWidth={1.5} />
          </div>
        </div>

        <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-white/5" />
      </section>

      {/* Profile Completion */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300">
              <Sparkles size={18} />
            </span>

            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Profile Completion
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Complete your information to build your profile.
              </p>
            </div>
          </div>

          <span className="text-lg font-bold text-cyan-700 dark:text-cyan-400">
            {completion}%
          </span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>
      </section>

      {/* Profile Form */}
      <form onSubmit={save} className="space-y-5">

        {/* Account Information */}
        <section className={sectionClass}>
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <ShieldCheck size={21} />
            </span>

            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Account Information
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Manage your basic WebLinux account details.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Username
              <input
                className={`${inputClass} bg-slate-50 dark:bg-slate-900`}
                value={user?.username || ''}
                disabled
              />
              <span className="mt-1 block text-xs font-normal text-slate-400">
                Username cannot be changed.
              </span>
            </label>

            <label className={labelClass}>
              Email Address
              <input
                className={inputClass}
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
            <CalendarDays size={19} className="text-cyan-600 dark:text-cyan-400" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Member Since
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : 'Not available'}
              </p>
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <section className={sectionClass}>
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              <User size={21} />
            </span>

            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Personal Information
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Add your personal details.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Full Name
              <input
                className={inputClass}
                type="text"
                maxLength={80}
                placeholder="Enter your full name"
                value={profile.fullName}
                onChange={e => handleProfileChange('fullName', e.target.value)}
              />
            </label>

            <label className={labelClass}>
              Age
              <input
                className={inputClass}
                type="number"
                min="1"
                max="120"
                placeholder="Enter your age"
                value={profile.age}
                onChange={e => handleProfileChange('age', e.target.value)}
              />
            </label>

            <label className={labelClass}>
              Phone Number
              <input
                className={inputClass}
                type="tel"
                maxLength={25}
                placeholder="Enter your phone number"
                value={profile.phone}
                onChange={e => handleProfileChange('phone', e.target.value)}
              />
            </label>

            <label className={labelClass}>
              Location
              <input
                className={inputClass}
                type="text"
                maxLength={100}
                placeholder="e.g. Chittagong, Bangladesh"
                value={profile.location}
                onChange={e => handleProfileChange('location', e.target.value)}
              />
            </label>
          </div>
        </section>

        {/* Professional Information */}
        <section className={sectionClass}>
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <GraduationCap size={21} />
            </span>

            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Professional Information
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Tell us about your work or education.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Occupation
              <input
                className={inputClass}
                type="text"
                maxLength={80}
                placeholder="e.g. Student, Developer, Professional"
                value={profile.occupation}
                onChange={e => handleProfileChange('occupation', e.target.value)}
              />
            </label>

            <label className={labelClass}>
              Institution / Company
              <input
                className={inputClass}
                type="text"
                maxLength={120}
                placeholder="Enter your institution or company"
                value={profile.institution}
                onChange={e => handleProfileChange('institution', e.target.value)}
              />
            </label>
          </div>
        </section>

        {/* Additional Information */}
        <section className={sectionClass}>
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <FileText size={21} />
            </span>

            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Additional Information
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Share more about yourself.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <label className={labelClass}>
              Website / Portfolio
              <div className="relative">
                <Globe
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  className={`${inputClass} pl-10`}
                  type="url"
                  maxLength={200}
                  placeholder="https://example.com"
                  value={profile.website}
                  onChange={e => handleProfileChange('website', e.target.value)}
                />
              </div>
            </label>

            <label className={labelClass}>
              Bio / About Me
              <textarea
                className={`${inputClass} min-h-28 resize-y`}
                maxLength={500}
                placeholder="Write something about yourself..."
                value={profile.bio}
                onChange={e => handleProfileChange('bio', e.target.value)}
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {profile.bio.length}/500 characters
              </p>
            </label>
          </div>
        </section>

        {/* Save Changes */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Save Your Profile
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Save your account and personal information.
              </p>
            </div>

            <button
              type="submit"
              className="btn btn-pri inline-flex items-center justify-center gap-2 sm:min-w-40"
              disabled={saving}
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>

          {msg.t && (
            <p
              className={
                'mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-sm dark:border-slate-700 ' +
                (msg.bad
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-emerald-700 dark:text-emerald-400')
              }
              role="status"
            >
              {!msg.bad && <CheckCircle2 size={17} />}
              {msg.t}
            </p>
          )}
        </section>

      </form>

      {/* Update Password */}
      <section className={sectionClass}>
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            <ShieldCheck size={21} />
          </span>

          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Update Password
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Change your password to keep your account secure.
            </p>
          </div>
        </div>

        <form onSubmit={updatePassword} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">

            <label className={labelClass}>
              Current Password
              <div className="relative">
                <input
                  className={`${inputClass} pr-11`}
                  type={showPasswords.current ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  value={passwordData.currentPassword}
                  onChange={e =>
                    setPasswordData(prev => ({
                      ...prev,
                      currentPassword: e.target.value
                    }))
                  }
                  required
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords(prev => ({
                      ...prev,
                      current: !prev.current
                    }))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600"
                >
                  {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
            <div className="hidden sm:block" />

            <label className={labelClass}>
              New Password
              <div className="relative">
                <input
                  className={`${inputClass} pr-11`}
                  type={showPasswords.new ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  minLength={8}
                  maxLength={72}
                  value={passwordData.newPassword}
                  onChange={e =>
                    setPasswordData(prev => ({
                      ...prev,
                      newPassword: e.target.value
                    }))
                  }
                  required
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords(prev => ({
                      ...prev,
                      new: !prev.new
                    }))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600"
                >
                  {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <span className="mt-1 block text-xs font-normal text-slate-400">
                Minimum 8 characters.
              </span>
            </label>
            
                        <label className={labelClass}>
              Confirm New Password
              <div className="relative">
                <input
                  className={`${inputClass} pr-11`}
                  type={showPasswords.confirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  minLength={8}
                  maxLength={72}
                  value={passwordData.confirmPassword}
                  onChange={e =>
                    setPasswordData(prev => ({
                      ...prev,
                      confirmPassword: e.target.value
                    }))
                  }
                  required
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPasswords(prev => ({
                      ...prev,
                      confirm: !prev.confirm
                    }))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600"
                >
                  {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your new password will be securely encrypted before saving.
            </p>

            <button
              type="submit"
              className="btn btn-pri inline-flex items-center justify-center gap-2 sm:min-w-44"
              disabled={passwordSaving}
            >
              {passwordSaving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <ShieldCheck size={17} />
                  Update Password
                </>
              )}
            </button>
          </div>

          {passwordMsg.t && (
            <p
              className={
                'flex items-center gap-2 border-t border-slate-100 pt-3 text-sm dark:border-slate-700 ' +
                (passwordMsg.bad
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-emerald-700 dark:text-emerald-400')
              }
              role="status"
            >
              {!passwordMsg.bad && <CheckCircle2 size={17} />}
              {passwordMsg.t}
            </p>
          )}
        </form>
      </section>
      
      {/* Privacy Information */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <div>
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            Your Account, Your Information
          </p>
          <p className="mt-1 text-xs leading-5 text-emerald-700 dark:text-emerald-400">
            Your profile information is associated with your WebLinux account.
            Personal information fields are optional.
          </p>
        </div>
      </div>

    </div>
  );
}
