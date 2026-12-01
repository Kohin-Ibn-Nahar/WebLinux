
import { useEffect, useState } from 'react';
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

  // Load saved profile information from MongoDB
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

  // Save account email and personal profile information
  const save = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMsg({ t: '', bad: false });

    try {
      // Update email
      const emailResponse = await api.put('/users/me', { email });

      // Update personal profile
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

  const inputClass =
    'input mt-1';

  const labelClass =
    'block text-sm font-medium text-slate-700 dark:text-slate-200';

  if (loading) {
    return (
      <div className="max-w-3xl">
        <h1 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">
          Profile
        </h1>
        <div className="card p-6 text-sm text-slate-500 dark:text-slate-400">
          Loading your profile...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl pb-8">

      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account and personal information.
        </p>
      </div>

      <form onSubmit={save} className="space-y-5">

        {/* Account Information */}
        <section className="card space-y-4 p-5">

          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Account Information
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Your basic WebLinux account details.
            </p>
          </div>

          <label className={labelClass}>
            Username
            <input
              className={`${inputClass} bg-slate-50 dark:bg-slate-900`}
              value={user?.username || ''}
              disabled
            />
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

          <div>
            <p className={labelClass}>
              Member Since
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : 'Not available'}
            </p>
          </div>

        </section>

        {/* Personal Information */}
        <section className="card space-y-4 p-5">

          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              These details are optional.
            </p>
          </div>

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

        </section>

        {/* Professional Information */}
        <section className="card space-y-4 p-5">

          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Professional Information
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Tell us about your work or education.
            </p>
          </div>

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

        </section>

        {/* Additional Information */}
        <section className="card space-y-4 p-5">

          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Additional Information
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Add some more information about yourself.
            </p>
          </div>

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

          <label className={labelClass}>
            Website / Portfolio
            <input
              className={inputClass}
              type="url"
              maxLength={200}
              placeholder="https://example.com"
              value={profile.website}
              onChange={e => handleProfileChange('website', e.target.value)}
            />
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
              {profile.bio.length}/500
            </p>
          </label>

        </section>

        {/* Save Changes */}
        <div className="card space-y-3 p-5">

          <button
            type="submit"
            className="btn btn-pri w-full sm:w-auto"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

          <p
            className={
              'min-h-5 text-sm ' +
              (msg.bad
                ? 'text-red-700 dark:text-red-400'
                : 'text-teal-700 dark:text-teal-400')
            }
            role="status"
          >
            {msg.t}
          </p>

        </div>

      </form>
    </div>
  );
}
