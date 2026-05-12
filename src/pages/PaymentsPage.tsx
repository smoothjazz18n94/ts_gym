// src/pages/PaymentsPage.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { paymentsApi, membersApi } from '@/lib/supabase';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const METHODS: Record<string,string> = { CASH: 'Cash', CARD: 'Card', MOBILE_MONEY_MTN: 'MTN MoMo', MOBILE_MONEY_VODAFONE: 'Vodafone Cash', BANK_TRANSFER: 'Bank Transfer' };

export default function PaymentsPage() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const { register, handleSubmit, reset } = useForm();
  const { data: res, isLoading } = useQuery({ queryKey: ['payments'], queryFn: () => paymentsApi.list() });
  const { data: membersRes } = useQuery({ queryKey: ['members-simple'], queryFn: () => membersApi.list() });
  const { data: monthRev } = useQuery({ queryKey: ['month-revenue'], queryFn: paymentsApi.monthlyRevenue });
  const { data: totalRev } = useQuery({ queryKey: ['total-revenue'], queryFn: paymentsApi.totalRevenue });

  const payments = res?.data ?? [];
  const members = membersRes?.data ?? [];

  const create = useMutation({
    mutationFn: (d: any) => paymentsApi.create({ ...d, amount: Number(d.amount), paid_at: new Date().toISOString() }),
    onSuccess: () => { toast.success('Payment recorded!'); qc.invalidateQueries({ queryKey: ['payments'] }); qc.invalidateQueries({ queryKey: ['month-revenue'] }); setShowModal(false); reset(); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold">Payments</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text3)' }}>Track revenue and transactions</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={15}/> Record Payment</button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Revenue', val: `₵${Number(totalRev ?? 0).toLocaleString()}`, color: 'var(--green)' },
          { label: 'This Month', val: `₵${Number(monthRev ?? 0).toLocaleString()}`, color: 'var(--accent)' },
          { label: 'Transactions', val: payments.length, color: 'var(--purple)' },
        ].map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="card">
            <div className="label mb-2">{c.label}</div>
            <div className="font-display text-3xl font-extrabold" style={{ color: c.color }}>{c.val}</div>
          </motion.div>
        ))}
      </div>

      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
        <table className="w-full border-collapse">
          <thead><tr>{['Member','Amount','Method','Date','Status'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
          <tbody>
            {isLoading ? Array(6).fill(0).map((_,i) => <tr key={i}><td colSpan={5} className="td"><div className="h-4 rounded animate-pulse" style={{ background: 'var(--bg4)' }}/></td></tr>)
              : payments.map((p: any) => (
              <tr key={p.id} className="tr border-b" style={{ borderColor: 'var(--border)' }}>
                <td className="td font-semibold">{p.member?.first_name} {p.member?.last_name}</td>
                <td className="td font-bold" style={{ color: 'var(--green)' }}>₵{Number(p.amount).toLocaleString()}</td>
                <td className="td text-sm" style={{ color: 'var(--text2)' }}>{METHODS[p.method] || p.method}</td>
                <td className="td text-xs" style={{ color: 'var(--text3)' }}>{format(new Date(p.paid_at), 'MMM d, yyyy')}</td>
                <td className="td"><span className="badge badge-active"><span className="w-1.5 h-1.5 rounded-full bg-current"/>Paid</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)}>
          <div className="rounded-2xl border p-7 w-full max-w-md" style={{ background: 'var(--bg3)', borderColor: 'var(--border2)' }} onClick={e => e.stopPropagation()}>
            <h2 className="font-display text-xl font-bold mb-5">Record Payment</h2>
            <form onSubmit={handleSubmit(d => create.mutate(d))}>
              <div className="mb-4"><label className="label">Member *</label>
                <select className="input" {...register('member_id', { required: true })}>
                  <option value="">Select member...</option>
                  {members.map((m: any) => <option key={m.id} value={m.id}>{m.first_name} {m.last_name} ({m.member_code})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div><label className="label">Amount (₵) *</label><input className="input" type="number" step="0.01" {...register('amount', { required: true })} placeholder="850" /></div>
                <div><label className="label">Method *</label>
                  <select className="input" {...register('method', { required: true })}>
                    <option value="">Select...</option>
                    {Object.entries(METHODS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div className="mb-6"><label className="label">Description</label><input className="input" {...register('description')} placeholder="Monthly membership" /></div>
              <div className="flex gap-3 justify-end">
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={create.isPending}>{create.isPending ? 'Saving...' : 'Record Payment'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
