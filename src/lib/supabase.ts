// src/lib/supabase.ts
// Single file for ALL database operations — no backend needed
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── Types ─────────────────────────────────────────────────────────────────────
export type MemberStatus = 'ACTIVE' | 'EXPIRED' | 'FROZEN' | 'CANCELLED';
export type PaymentMethod = 'CASH' | 'CARD' | 'MOBILE_MONEY_MTN' | 'MOBILE_MONEY_VODAFONE' | 'BANK_TRANSFER';

export interface Member {
  id: string;
  member_code: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string;
  status: MemberStatus;
  gender: string | null;
  emergency_name: string | null;
  emergency_phone: string | null;
  medical_notes: string | null;
  joined_at: string;
  created_at: string;
}

export interface Plan {
  id: string;
  name: string;
  description: string | null;
  price: number;
  duration_days: number;
  features: string[];
  color: string;
  is_active: boolean;
}

export interface Membership {
  id: string;
  member_id: string;
  plan_id: string;
  start_date: string;
  end_date: string;
  status: MemberStatus;
  plan?: Plan;
  member?: Member;
}

export interface Payment {
  id: string;
  member_id: string;
  membership_id: string | null;
  amount: number;
  method: PaymentMethod;
  description: string | null;
  paid_at: string;
  member?: Member;
}

export interface AttendanceLog {
  id: string;
  member_id: string;
  type: 'CHECK_IN' | 'CHECK_OUT';
  timestamp: string;
  method: string;
  member?: Member;
}

export interface Trainer {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  specializations: string[];
  is_active: boolean;
  is_full_time: boolean;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    supabase.auth.signInWithPassword({ email, password }),
  logout: () => supabase.auth.signOut(),
  getSession: () => supabase.auth.getSession(),
};

// ── Members ───────────────────────────────────────────────────────────────────
export const membersApi = {
  list: async (search?: string, status?: string) => {
    let q = supabase
      .from('members')
      .select('*, memberships(*, plan:plans(*))')
      .order('joined_at', { ascending: false });
    if (status && status !== 'all') q = q.eq('status', status);
    if (search) q = q.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,member_code.ilike.%${search}%,phone.ilike.%${search}%`);
    return q;
  },

  get: (id: string) =>
    supabase
      .from('members')
      .select('*, memberships(*, plan:plans(*)), payments(*), attendance_logs(*)')
      .eq('id', id)
      .single(),

  create: async (data: Partial<Member> & { plan_id?: string }) => {
    // Get count for member code
    const { count } = await supabase.from('members').select('*', { count: 'exact', head: true });
    const memberCode = `GF-${String((count || 0) + 1).padStart(4, '0')}`;

    const { plan_id, ...memberData } = data;

const { data: member, error } = await supabase
  .from('members')
  .insert({ ...memberData, member_code: memberCode })
      .select()
      .single();

    if (error) throw error;

    // Auto-create membership if plan selected
    if (plan_id && member) {
  const { data: plan } = await supabase.from('plans').select('*').eq('id', plan_id).single();
      if (plan) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + plan.duration_days);
        await supabase.from('memberships').insert({
          member_id: member.id,
          plan_id: plan.id,
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          status: 'ACTIVE',
        });
      }
    }
    return member;
  },

  update: (id: string, data: Partial<Member>) =>
    supabase.from('members').update(data).eq('id', id).select().single(),

  delete: (id: string) =>
    supabase.from('members').update({ status: 'CANCELLED' }).eq('id', id),

  checkIn: async (memberCode: string) => {
    const { data: member, error } = await supabase
      .from('members')
      .select('*')
      .eq('member_code', memberCode.trim().toUpperCase())
      .single();
    if (error || !member) throw new Error('Member not found');
    await supabase.from('attendance_logs').insert({
      member_id: member.id,
      type: 'CHECK_IN',
      method: 'MANUAL',
      timestamp: new Date().toISOString(),
    });
    return member;
  },

  expiring: async (days = 7) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + days);
    return supabase
      .from('memberships')
      .select('*, member:members(*), plan:plans(*)')
      .eq('status', 'ACTIVE')
      .lte('end_date', cutoff.toISOString())
      .gte('end_date', new Date().toISOString())
      .order('end_date', { ascending: true });
  },
};

// ── Plans ─────────────────────────────────────────────────────────────────────
export const plansApi = {
  list: () => supabase.from('plans').select('*').eq('is_active', true).order('price'),
  create: (data: Partial<Plan>) => supabase.from('plans').insert(data).select().single(),
  update: (id: string, data: Partial<Plan>) => supabase.from('plans').update(data).eq('id', id),
  delete: (id: string) => supabase.from('plans').update({ is_active: false }).eq('id', id),
};

// ── Payments ──────────────────────────────────────────────────────────────────
export const paymentsApi = {
  list: async (limit = 50) =>
    supabase
      .from('payments')
      .select('*, member:members(first_name, last_name, member_code)')
      .order('paid_at', { ascending: false })
      .limit(limit),

  create: (data: Partial<Payment>) =>
    supabase.from('payments').insert(data).select().single(),

  totalRevenue: async () => {
    const { data } = await supabase.from('payments').select('amount');
    return data?.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;
  },

  monthlyRevenue: async () => {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const { data } = await supabase
      .from('payments')
      .select('amount')
      .gte('paid_at', start.toISOString());
    return data?.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;
  },
};

// ── Attendance ────────────────────────────────────────────────────────────────
export const attendanceApi = {
  today: async () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return supabase
      .from('attendance_logs')
      .select('*, member:members(first_name, last_name, member_code)')
      .gte('timestamp', start.toISOString())
      .order('timestamp', { ascending: false });
  },
  list: (memberId?: string) => {
    let q = supabase
      .from('attendance_logs')
      .select('*, member:members(first_name, last_name)')
      .order('timestamp', { ascending: false })
      .limit(100);
    if (memberId) q = q.eq('member_id', memberId);
    return q;
  },
};

// ── Trainers ──────────────────────────────────────────────────────────────────
export const trainersApi = {
  list: () => supabase.from('trainers').select('*').eq('is_active', true),
  create: (data: Partial<Trainer>) => supabase.from('trainers').insert(data).select().single(),
  update: (id: string, data: Partial<Trainer>) => supabase.from('trainers').update(data).eq('id', id),
};

// ── Dashboard Stats ───────────────────────────────────────────────────────────
export const dashboardApi = {
  stats: async () => {
    const [
      { count: total },
      { count: active },
      { count: expired },
      { count: expiring },
      { data: todayLogs },
      { data: recentPayments },
    ] = await Promise.all([
      supabase.from('members').select('*', { count: 'exact', head: true }),
      supabase.from('members').select('*', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
      supabase.from('members').select('*', { count: 'exact', head: true }).eq('status', 'EXPIRED'),
      supabase.from('memberships').select('*', { count: 'exact', head: true })
        .eq('status', 'ACTIVE')
        .lte('end_date', new Date(Date.now() + 7 * 86400000).toISOString())
        .gte('end_date', new Date().toISOString()),
      supabase.from('attendance_logs').select('id').gte('timestamp', new Date(new Date().setHours(0,0,0,0)).toISOString()),
      supabase.from('payments').select('amount').gte('paid_at', new Date(new Date().setDate(1)).toISOString()),
    ]);

    const monthRevenue = recentPayments?.reduce((s, p) => s + Number(p.amount), 0) ?? 0;

    return { total, active, expired, expiring, todayCheckins: todayLogs?.length ?? 0, monthRevenue };
  },
};
