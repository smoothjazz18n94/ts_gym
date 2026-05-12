// src/pages/MemberProfilePage.tsx

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Phone,
  Mail,
  CheckCircle,
} from 'lucide-react';
import { membersApi } from '@/lib/supabase';
import { format } from 'date-fns';

export default function MemberProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: res, isLoading } = useQuery({
    queryKey: ['member', id],
    queryFn: () => membersApi.get(id!),
    enabled: !!id,
  });

  const m = res?.data;

  if (isLoading) {
    return (
      <div
        className="text-center py-20"
        style={{ color: 'var(--text3)' }}
      >
        Loading...
      </div>
    );
  }

  if (!m) {
    return (
      <div
        className="text-center py-20"
        style={{ color: 'var(--text3)' }}
      >
        Member not found
      </div>
    );
  }

  const activeMembership = m.memberships?.find(
    (ms: any) => ms.status === 'ACTIVE'
  );

  const totalPaid =
    m.payments?.reduce(
      (s: number, p: any) => s + Number(p.amount),
      0
    ) ?? 0;

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <button
        onClick={() => navigate('/members')}
        className="flex items-center gap-2 text-sm mb-5 transition-colors flex-wrap"
        style={{ color: 'var(--text3)' }}
      >
        <ArrowLeft size={15} />
        Back to Members
      </button>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mb-4 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6 min-w-0"
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold font-display flex-shrink-0"
          style={{
            background: 'rgba(139,92,246,0.2)',
            color: 'var(--purple)',
          }}
        >
          {m.first_name[0]}
          {m.last_name[0]}
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold mb-1 break-words">
            {m.first_name} {m.last_name}
          </h2>

          <div
            className="text-sm font-mono mb-2 break-all"
            style={{ color: 'var(--text3)' }}
          >
            {m.member_code}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-5 text-sm">
            {m.phone && (
              <span
                className="flex items-center gap-1.5 break-all"
                style={{ color: 'var(--text2)' }}
              >
                <Phone size={13} />
                {m.phone}
              </span>
            )}

            {m.email && (
              <span
                className="flex items-center gap-1.5 break-all"
                style={{ color: 'var(--text2)' }}
              >
                <Mail size={13} />
                {m.email}
              </span>
            )}
          </div>
        </div>

        <div className="w-full sm:w-auto">
          <span
            className={`badge badge-${m.status.toLowerCase()}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {m.status}
          </span>
        </div>
      </motion.div>

      {/* TOP STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-4">
        <div className="card min-w-0">
          <div className="section-title mb-3">
            Membership
          </div>

          {activeMembership ? (
            <>
              <div
                className="font-display text-lg sm:text-xl font-bold mb-1 break-words"
                style={{
                  color:
                    activeMembership.plan?.color ||
                    'var(--purple)',
                }}
              >
                {activeMembership.plan?.name}
              </div>

              <div
                className="text-sm mb-2 break-words"
                style={{ color: 'var(--text3)' }}
              >
                ₵{activeMembership.plan?.price}/month
              </div>

              <div
                className="text-xs break-words"
                style={{ color: 'var(--text3)' }}
              >
                Expires:{' '}
                {format(
                  new Date(activeMembership.end_date),
                  'MMM d, yyyy'
                )}
              </div>
            </>
          ) : (
            <div
              className="text-sm"
              style={{ color: 'var(--text3)' }}
            >
              No active membership
            </div>
          )}
        </div>

        <div className="card min-w-0">
          <div className="section-title mb-3">Stats</div>

          {[
            {
              label: 'Total Visits',
              val: m.attendance_logs?.length ?? 0,
            },
            {
              label: 'Total Paid',
              val: `₵${totalPaid.toLocaleString()}`,
            },
            {
              label: 'Payments',
              val: m.payments?.length ?? 0,
            },
          ].map((s) => (
            <div
              key={s.label}
              className="flex justify-between gap-3 text-sm py-1.5"
            >
              <span
                className="break-words"
                style={{ color: 'var(--text3)' }}
              >
                {s.label}
              </span>

              <span className="font-bold text-right break-words">
                {s.val}
              </span>
            </div>
          ))}
        </div>

        <div className="card min-w-0">
          <div className="section-title mb-3">
            Emergency Contact
          </div>

          {m.emergency_name ? (
            <div className="text-sm">
              <div className="font-semibold mb-1 break-words">
                {m.emergency_name}
              </div>

              {m.emergency_phone && (
                <div
                  className="flex items-center gap-1.5 break-all"
                  style={{ color: 'var(--text2)' }}
                >
                  <Phone size={13} />
                  {m.emergency_phone}
                </div>
              )}
            </div>
          ) : (
            <div
              className="text-sm"
              style={{ color: 'var(--text3)' }}
            >
              No emergency contact on file
            </div>
          )}

          {m.medical_notes && (
            <div
              className="mt-3 p-2 rounded-xl text-xs break-words"
              style={{
                background: 'rgba(245,158,11,0.1)',
                color: 'var(--amber)',
              }}
            >
              ⚕️ {m.medical_notes}
            </div>
          )}
        </div>
      </div>

      {/* HISTORY */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="card min-w-0">
          <div className="section-title mb-3">
            Recent Attendance
          </div>

          {m.attendance_logs?.length ? (
            m.attendance_logs
              .slice(0, 8)
              .map((log: any) => (
                <div
                  key={log.id}
                  className="flex items-center gap-3 py-2 border-b min-w-0"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0"
                    style={{
                      background:
                        log.type === 'CHECK_IN'
                          ? 'rgba(34,197,94,0.15)'
                          : 'rgba(239,68,68,0.15)',
                      color:
                        log.type === 'CHECK_IN'
                          ? 'var(--green)'
                          : 'var(--red)',
                    }}
                  >
                    ↓
                  </div>

                  <div className="flex-1 text-sm min-w-0 truncate">
                    {log.type === 'CHECK_IN'
                      ? 'Checked In'
                      : 'Checked Out'}
                  </div>

                  <div
                    className="text-xs flex-shrink-0 whitespace-nowrap"
                    style={{ color: 'var(--text3)' }}
                  >
                    {format(
                      new Date(log.timestamp),
                      'MMM d, h:mm a'
                    )}
                  </div>
                </div>
              ))
          ) : (
            <div
              className="text-sm py-4 text-center"
              style={{ color: 'var(--text3)' }}
            >
              No attendance records
            </div>
          )}
        </div>

        <div className="card min-w-0">
          <div className="section-title mb-3">
            Payment History
          </div>

          {m.payments?.length ? (
            m.payments.slice(0, 8).map((p: any) => (
              <div
                key={p.id}
                className="flex items-center gap-3 py-2 border-b min-w-0"
                style={{ borderColor: 'var(--border)' }}
              >
                <CheckCircle
                  size={16}
                  style={{
                    color: 'var(--green)',
                    flexShrink: 0,
                  }}
                />

                <div className="flex-1 text-sm truncate min-w-0">
                  {p.description || 'Payment'}
                </div>

                <div className="text-right flex-shrink-0">
                  <div
                    className="text-sm font-bold whitespace-nowrap"
                    style={{ color: 'var(--green)' }}
                  >
                    ₵{Number(p.amount).toLocaleString()}
                  </div>

                  <div
                    className="text-xs whitespace-nowrap"
                    style={{ color: 'var(--text3)' }}
                  >
                    {format(
                      new Date(p.paid_at),
                      'MMM d, yyyy'
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div
              className="text-sm py-4 text-center"
              style={{ color: 'var(--text3)' }}
            >
              No payment records
            </div>
          )}
        </div>
      </div>
    </div>
  );
}