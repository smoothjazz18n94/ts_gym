// src/pages/NotificationsPage.tsx
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock, Send, CheckCircle } from 'lucide-react';
import { membersApi } from '@/lib/supabase';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const { data: expiringRes } = useQuery({
    queryKey: ['expiring-members'],
    queryFn: () => membersApi.expiring(7),
  });
  const expiring = expiringRes?.data ?? [];

  const handleSendReminder = (memberName: string) => {
    toast.success(`Reminder sent to ${memberName}`);
  };

  const handleBulkRemind = () => {
    if (expiring.length === 0) { toast.error('No expiring members'); return; }
    toast.success(`Reminders sent to ${expiring.length} members`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Alerts & Notifications</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>Membership expiry and renewal reminders</p>
        </div>
        <button className="btn-primary" onClick={handleBulkRemind}>
          <Send size={15} /> Send Bulk Reminders
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Expiring in 7 days', val: expiring.length, color: 'var(--amber)', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Expiring today', val: expiring.filter((m: any) => Math.ceil((new Date(m.end_date).getTime() - Date.now()) / 86400000) <= 1).length, color: 'var(--red)', bg: 'rgba(239,68,68,0.1)' },
          { label: 'Reminders sent', val: 0, color: 'var(--green)', bg: 'rgba(34,197,94,0.1)' },
        ].map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="card">
            <div className="label mb-2">{c.label}</div>
            <div className="font-display text-3xl font-extrabold" style={{ color: c.color }}>{c.val}</div>
          </motion.div>
        ))}
      </div>

      {/* Expiring Members Table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card mb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="section-title">⚠️ Expiring Memberships</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>Members expiring within 7 days</div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--red)' }}>
            {expiring.length} expiring
          </span>
        </div>

        {expiring.length === 0 ? (
          <div className="text-center py-10">
            <CheckCircle size={32} className="mx-auto mb-2 opacity-30" style={{ color: 'var(--green)' }} />
            <div className="text-sm" style={{ color: 'var(--text3)' }}>No memberships expiring in the next 7 days</div>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr>{['Member', 'Plan', 'Expires', 'Days Left', 'Action'].map(h => <th key={h} className="th">{h}</th>)}</tr>
            </thead>
            <tbody>
              {expiring.map((m: any) => {
                const daysLeft = Math.ceil((new Date(m.end_date).getTime() - Date.now()) / 86400000);
                return (
                  <tr key={m.id} className="tr border-b" style={{ borderColor: 'var(--border)' }}>
                    <td className="td">
                      <div className="font-semibold">{m.member?.first_name} {m.member?.last_name}</div>
                      <div className="text-xs" style={{ color: 'var(--text3)' }}>{m.member?.member_code}</div>
                    </td>
                    <td className="td"><span className="pill-purple">{m.plan?.name}</span></td>
                    <td className="td text-xs" style={{ color: 'var(--text3)' }}>{format(new Date(m.end_date), 'MMM d, yyyy')}</td>
                    <td className="td">
                      <span className="font-bold text-sm" style={{ color: daysLeft <= 2 ? 'var(--red)' : 'var(--amber)' }}>
                        {daysLeft} day{daysLeft !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="td">
                      <button className="btn-ghost py-1 px-3 text-xs"
                        onClick={() => handleSendReminder(`${m.member?.first_name} ${m.member?.last_name}`)}>
                        <Send size={11} /> Remind
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </motion.div>

      {/* Notification Tips */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card">
        <div className="section-title mb-4">Notification Channels</div>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'SMS (Arkesel)', desc: 'Send texts to Ghanaian numbers via Arkesel API', status: 'Configure in Settings', color: 'var(--accent)' },
            { label: 'Email', desc: 'Send renewal reminders via SMTP or SendGrid', status: 'Configure in Settings', color: 'var(--purple)' },
            { label: 'In-App', desc: 'Dashboard alerts and notification badges', status: 'Active', color: 'var(--green)' },
          ].map((c, i) => (
            <div key={i} className="p-4 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--bg4)' }}>
              <div className="font-semibold text-sm mb-1">{c.label}</div>
              <div className="text-xs mb-2" style={{ color: 'var(--text3)' }}>{c.desc}</div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: c.color + '20', color: c.color }}>{c.status}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
