// src/pages/CheckInPage.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { QrCode, CheckCircle } from 'lucide-react';
import { membersApi, attendanceApi } from '@/lib/supabase';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function CheckInPage() {
  const [input, setInput] = useState('');
  const [lastMember, setLastMember] = useState<any>(null);
  const qc = useQueryClient();

  const { data: res } = useQuery({ queryKey: ['today-checkins'], queryFn: attendanceApi.today, refetchInterval: 10000 });
  const logs = res?.data ?? [];

  const checkin = useMutation({
    mutationFn: (code: string) => membersApi.checkIn(code),
    onSuccess: (member) => {
      setLastMember(member);
      setInput('');
      qc.invalidateQueries({ queryKey: ['today-checkins'] });
      toast.success('Check-in recorded!');
      setTimeout(() => setLastMember(null), 4000);
    },
    onError: (e: any) => toast.error(e.message || 'Member not found'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold">Check-In</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>Scan QR code or enter member ID</p></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="card mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="section-title">Scanner</div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--green)' }}>Ready</span>
            </div>
            <div className="rounded-2xl border-2 border-dashed h-56 flex flex-col items-center justify-center gap-3 mb-4 cursor-pointer"
                 style={{ borderColor: 'var(--border2)', background: 'var(--bg4)' }}
                 onClick={() => document.getElementById('checkin-input')?.focus()}>
              <QrCode size={48} style={{ color: 'var(--accent)', opacity: 0.6 }} />
              <div className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>Ready to Scan</div>
              <div className="text-xs" style={{ color: 'var(--text3)' }}>Point member QR code at camera</div>
            </div>
            <div className="flex gap-2">
              <input id="checkin-input" className="input flex-1" placeholder="Enter Member ID (e.g. GF-0001)"
                value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && input.trim() && checkin.mutate(input)} />
              <button className="btn-primary" onClick={() => input.trim() && checkin.mutate(input)} disabled={checkin.isPending || !input.trim()}>Check In</button>
            </div>
          </div>
          <AnimatePresence>
            {lastMember && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                className="card border" style={{ borderColor: 'var(--green)', background: 'rgba(34,197,94,0.05)' }}>
                <div className="flex items-center gap-4">
                  <CheckCircle size={32} style={{ color: 'var(--green)', flexShrink: 0 }} />
                  <div>
                    <div className="font-display text-lg font-bold" style={{ color: 'var(--green)' }}>Check-In Successful!</div>
                    <div className="text-sm font-semibold">{lastMember.first_name} {lastMember.last_name} — {lastMember.member_code}</div>
                    <div className="text-xs" style={{ color: 'var(--text3)' }}>{format(new Date(), 'h:mm a')}</div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="section-title">Today's Attendance</div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--green)' }}>{logs.length} logged</span>
          </div>
          <div className="flex flex-col divide-y max-h-96 overflow-y-auto">
            {logs.length === 0 ? <div className="text-sm py-8 text-center" style={{ color: 'var(--text3)' }}>No check-ins today</div>
              : logs.map((log: any) => (
                <div key={log.id} className="flex items-center gap-3 py-2.5">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                       style={{ background: 'rgba(34,197,94,0.15)', color: 'var(--green)' }}>
                    {log.member?.first_name?.[0]}{log.member?.last_name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{log.member?.first_name} {log.member?.last_name}</div>
                    <div className="text-xs" style={{ color: 'var(--text3)' }}>{log.member?.member_code}</div>
                  </div>
                  <div className="text-xs flex-shrink-0" style={{ color: 'var(--text3)' }}>{format(new Date(log.timestamp), 'h:mm a')}</div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
