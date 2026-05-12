// src/pages/SettingsPage.tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Bell, Shield, Info } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import toast from 'react-hot-toast';

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} className="relative w-12 h-6 rounded-full transition-colors flex-shrink-0"
            style={{ background: enabled ? 'var(--accent)' : 'var(--border2)' }}>
      <span className="absolute top-1 w-4 h-4 rounded-full transition-all"
            style={{ background: enabled ? '#0a0a0f' : 'var(--text3)', left: enabled ? 'calc(100% - 20px)' : '4px' }} />
    </button>
  );
}

const TABS = [
  { id: 'gym',      label: 'Gym Profile', icon: Building2 },
  { id: 'notifs',   label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'system',   label: 'System', icon: Info },
];

export default function SettingsPage() {
  const user = useAuthStore(s => s.user);
  const [tab, setTab] = useState('gym');
  const [notifs, setNotifs] = useState({ expiry: true, receipts: true, daily: false, welcome: true, sms: false, email: true });
  const [gymName, setGymName] = useState('GymFlow Accra');
  const [currency, setCurrency] = useState('₵');
  const [capacity, setCapacity] = useState('300');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handleSaveGym = () => toast.success('Gym profile saved!');

  const handleChangePw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmPw) { toast.error('Passwords do not match'); return; }
    if (newPw.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    const { error } = await supabase.auth.updateUser({ password: newPw });
    if (error) { toast.error(error.message); return; }
    toast.success('Password updated!');
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>Manage your gym configuration</p>
      </div>

      <div className="flex gap-6">
        {/* Tab sidebar */}
        <div className="w-48 flex-shrink-0">
          <div className="card p-2 flex flex-col gap-1">
            {TABS.map(t => {
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
                  style={{ background: tab === t.id ? 'rgba(139,92,246,0.12)' : 'transparent', color: tab === t.id ? 'var(--purple)' : 'var(--text3)' }}>
                  <Icon size={15} /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {tab === 'gym' && (
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="card">
              <div className="section-title mb-5">Gym Profile</div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div><label className="label">Gym Name</label><input className="input" value={gymName} onChange={e => setGymName(e.target.value)} /></div>
                <div><label className="label">City</label><input className="input" defaultValue="Accra, Ghana" /></div>
              </div>
              <div className="mb-4"><label className="label">Address</label><input className="input" defaultValue="14 Oxford Street, Osu, Accra" /></div>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div><label className="label">Phone</label><input className="input" defaultValue="+233 30 277 8800" /></div>
                <div><label className="label">Currency Symbol</label><input className="input" value={currency} onChange={e => setCurrency(e.target.value)} /></div>
                <div><label className="label">Capacity</label><input className="input" type="number" value={capacity} onChange={e => setCapacity(e.target.value)} /></div>
              </div>
              <button className="btn-primary" onClick={handleSaveGym}>Save Changes</button>
            </motion.div>
          )}

          {tab === 'notifs' && (
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="card">
              <div className="section-title mb-5">Notification Settings</div>
              <div className="flex flex-col divide-y" style={{ '--tw-divide-opacity': 0.5 } as any}>
                {[
                  { key: 'expiry',   label: 'Expiry Reminders',    desc: 'Alert 7 days before membership expires' },
                  { key: 'receipts', label: 'Payment Receipts',     desc: 'Auto-send receipt on every payment' },
                  { key: 'daily',    label: 'Daily Summary Email',  desc: 'End-of-day attendance & revenue report' },
                  { key: 'welcome',  label: 'Welcome Message',      desc: 'Onboarding message for new members' },
                  { key: 'sms',      label: 'SMS (Arkesel)',        desc: 'Send via Arkesel SMS — Ghana numbers' },
                  { key: 'email',    label: 'Email Notifications',  desc: 'Send via SMTP / SendGrid' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between py-4">
                    <div>
                      <div className="text-sm font-semibold">{item.label}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{item.desc}</div>
                    </div>
                    <Toggle enabled={notifs[item.key as keyof typeof notifs]}
                            onChange={() => setNotifs(n => ({ ...n, [item.key]: !n[item.key as keyof typeof notifs] }))} />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {tab === 'security' && (
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="card">
              <div className="section-title mb-1">Change Password</div>
              <div className="text-xs mb-5" style={{ color: 'var(--text3)' }}>Logged in as: {user?.email}</div>
              <form onSubmit={handleChangePw}>
                <div className="mb-4"><label className="label">New Password</label>
                  <input type="password" className="input" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="Min 8 characters" /></div>
                <div className="mb-6"><label className="label">Confirm New Password</label>
                  <input type="password" className="input" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} placeholder="Repeat password" /></div>
                <button type="submit" className="btn-primary"><Shield size={14} /> Update Password</button>
              </form>
              <div className="mt-6 p-4 rounded-xl border" style={{ borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.06)' }}>
                <div className="text-sm font-semibold mb-1" style={{ color: 'var(--amber)' }}>Security Tips</div>
                <ul className="text-xs flex flex-col gap-1" style={{ color: 'var(--text3)' }}>
                  <li>• Use at least 12 characters with mixed case and numbers</li>
                  <li>• Never share admin credentials with members</li>
                  <li>• All actions are logged in the audit trail</li>
                </ul>
              </div>
            </motion.div>
          )}

          {tab === 'system' && (
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="card">
              <div className="section-title mb-5">System Information</div>
              {[
                { label: 'Platform',  value: 'GymFlow Pro v1.0.0 (MVP)' },
                { label: 'Database',  value: 'Supabase PostgreSQL · Connected', ok: true },
                { label: 'Auth',      value: 'Supabase Auth · Active', ok: true },
                { label: 'User',      value: user?.email || '—' },
                { label: 'Timezone',  value: 'Africa/Accra' },
                { label: 'Currency',  value: `GHS (${currency})` },
                { label: 'Support',   value: 'support@gymflow.io', link: true },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-3 border-b text-sm"
                     style={{ borderColor: 'var(--border)' }}>
                  <span style={{ color: 'var(--text3)' }}>{item.label}</span>
                  <span className="font-semibold" style={{ color: item.ok ? 'var(--green)' : item.link ? 'var(--purple)' : 'var(--text)' }}>
                    {item.value}
                  </span>
                </div>
              ))}
              <div className="mt-6 p-4 rounded-xl" style={{ background: 'var(--bg4)' }}>
                <div className="text-xs font-semibold mb-2" style={{ color: 'var(--text3)' }}>ENVIRONMENT VARIABLES NEEDED</div>
                <code className="text-xs" style={{ color: 'var(--accent)' }}>
                  VITE_SUPABASE_URL=your_supabase_url<br />
                  VITE_SUPABASE_ANON_KEY=your_anon_key
                </code>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
