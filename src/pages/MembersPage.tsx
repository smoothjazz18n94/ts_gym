// src/pages/MembersPage.tsx

import { useState } from 'react';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Eye,
  Trash2,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { membersApi, plansApi } from '@/lib/supabase';
import { format } from 'date-fns';

const COLORS = [
  ['#8b5cf620', '#a78bfa'],
  ['#06b6d420', '#22d3ee'],
  ['#22c55e20', '#4ade80'],
  ['#f59e0b20', '#fbbf24'],
  ['#ef444420', '#f87171'],
  ['#ec489920', '#f472b6'],
];

const avatarColor = (id: string) =>
  COLORS[id.charCodeAt(0) % COLORS.length];

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const map: Record<string, string> = {
    ACTIVE: 'badge-active',
    EXPIRED: 'badge-expired',
    FROZEN: 'badge-frozen',
    CANCELLED: 'badge-expired',
  };

  return (
    <span
      className={`badge ${
        map[status] || 'badge-active'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />

      {status.charAt(0) +
        status.slice(1).toLowerCase()}
    </span>
  );
}

export default function MembersPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] =
    useState('all');

  const [showModal, setShowModal] =
    useState(false);

  const { register, handleSubmit, reset } =
    useForm();

  const { data: res, isLoading } = useQuery({
    queryKey: ['members', search, statusFilter],
    queryFn: () =>
      membersApi.list(search, statusFilter),
  });

  const { data: plansRes } = useQuery({
    queryKey: ['plans'],
    queryFn: plansApi.list,
  });

  const plans = plansRes?.data ?? [];
  const members = res?.data ?? [];

  const createMutation = useMutation({
    mutationFn: (data: any) =>
      membersApi.create(data),

    onSuccess: () => {
      toast.success('Member registered!');

      qc.invalidateQueries({
        queryKey: ['members'],
      });

      setShowModal(false);
      reset();
    },

    onError: (e: any) =>
      toast.error(e.message || 'Failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      membersApi.delete(id),

    onSuccess: () => {
      toast.success('Member deactivated');

      qc.invalidateQueries({
        queryKey: ['members'],
      });
    },
  });

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold">
            Members
          </h1>

          <p
            className="text-sm mt-1"
            style={{ color: 'var(--text3)' }}
          >
            {members.length} members found
          </p>
        </div>

        <button
          className="btn-primary w-full sm:w-auto"
          onClick={() => setShowModal(true)}
        >
          <Plus size={15} />
          Add Member
        </button>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
        <div
          className="flex items-center gap-2 rounded-xl px-3 py-2 border w-full lg:w-[220px] min-w-0"
          style={{
            background: 'var(--bg3)',
            borderColor: 'var(--border2)',
          }}
        >
          <Search
            size={14}
            style={{ color: 'var(--text3)' }}
          />

          <input
            className="bg-transparent border-none outline-none text-sm flex-1 min-w-0"
            placeholder="Search..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            style={{ color: 'var(--text)' }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            'all',
            'ACTIVE',
            'EXPIRED',
            'FROZEN',
          ].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="text-xs font-medium px-3 py-1.5 rounded-lg border transition-all whitespace-nowrap"
              style={{
                background:
                  statusFilter === s
                    ? 'var(--purple)'
                    : 'var(--bg3)',

                borderColor:
                  statusFilter === s
                    ? 'var(--purple)'
                    : 'var(--border2)',

                color:
                  statusFilter === s
                    ? '#fff'
                    : 'var(--text2)',
              }}
            >
              {s === 'all'
                ? 'All'
                : s.charAt(0) +
                  s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div
        className="rounded-2xl border overflow-x-auto"
        style={{ borderColor: 'var(--border)' }}
      >
        <table className="w-full border-collapse min-w-[900px] lg:min-w-0">
          <thead>
            <tr>
              {[
                'Member',
                'Plan',
                'Status',
                'Joined',
                'Expires',
                'Actions',
              ].map((h) => (
                <th key={h} className="th">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              Array(6)
                .fill(0)
                .map((_, i) => (
                  <tr key={i}>
                    <td
                      colSpan={6}
                      className="td"
                    >
                      <div
                        className="h-4 rounded animate-pulse"
                        style={{
                          background:
                            'var(--bg4)',
                        }}
                      />
                    </td>
                  </tr>
                ))
            ) : members.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="td text-center py-12"
                  style={{
                    color: 'var(--text3)',
                  }}
                >
                  No members found
                </td>
              </tr>
            ) : (
              members.map(
                (m: any, i: number) => {
                  const [bg, text] =
                    avatarColor(m.id);

                  const activePlan =
                    m.memberships?.find(
                      (ms: any) =>
                        ms.status ===
                        'ACTIVE'
                    );

                  return (
                    <motion.tr
                      key={m.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        delay: i * 0.03,
                      }}
                      className="tr border-b"
                      style={{
                        borderColor:
                          'var(--border)',
                      }}
                      onClick={() =>
                        navigate(
                          `/members/${m.id}`
                        )
                      }
                    >
                      <td className="td">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{
                              background: bg,
                              color: text,
                            }}
                          >
                            {m.first_name[0]}
                            {m.last_name[0]}
                          </div>

                          <div className="min-w-0">
                            <div className="font-semibold truncate">
                              {m.first_name}{' '}
                              {m.last_name}
                            </div>

                            <div
                              className="text-xs truncate"
                              style={{
                                color:
                                  'var(--text3)',
                              }}
                            >
                              {m.member_code}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="td">
                        {activePlan?.plan ? (
                          <span className="pill-purple whitespace-nowrap">
                            {
                              activePlan.plan
                                .name
                            }
                          </span>
                        ) : (
                          <span
                            style={{
                              color:
                                'var(--text3)',
                            }}
                          >
                            —
                          </span>
                        )}
                      </td>

                      <td className="td">
                        <StatusBadge
                          status={m.status}
                        />
                      </td>

                      <td
                        className="td text-xs whitespace-nowrap"
                        style={{
                          color: 'var(--text3)',
                        }}
                      >
                        {format(
                          new Date(
                            m.joined_at
                          ),
                          'MMM d, yyyy'
                        )}
                      </td>

                      <td
                        className="td text-xs whitespace-nowrap"
                        style={{
                          color:
                            activePlan?.end_date &&
                            new Date(
                              activePlan.end_date
                            ) < new Date()
                              ? 'var(--red)'
                              : 'var(--text2)',
                        }}
                      >
                        {activePlan?.end_date
                          ? format(
                              new Date(
                                activePlan.end_date
                              ),
                              'MMM d, yyyy'
                            )
                          : '—'}
                      </td>

                      <td
                        className="td"
                        onClick={(e) =>
                          e.stopPropagation()
                        }
                      >
                        <div className="flex gap-1.5">
                          <button
                            onClick={() =>
                              navigate(
                                `/members/${m.id}`
                              )
                            }
                            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{
                              background:
                                'rgba(6,182,212,0.15)',
                              color:
                                'var(--cyan)',
                            }}
                          >
                            <Eye size={12} />
                          </button>

                          <button
                            onClick={() =>
                              confirm(
                                'Deactivate?'
                              ) &&
                              deleteMutation.mutate(
                                m.id
                              )
                            }
                            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{
                              background:
                                'rgba(239,68,68,0.15)',
                              color:
                                'var(--red)',
                            }}
                          >
                            <Trash2
                              size={12}
                            />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                }
              )
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="rounded-2xl border p-5 sm:p-7 w-full max-w-lg max-h-[88vh] overflow-y-auto relative"
            style={{
              background: 'var(--bg3)',
              borderColor: 'var(--border2)',
            }}
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <h2 className="font-display text-xl font-bold mb-1">
              Add New Member
            </h2>

            <p
              className="text-sm mb-6"
              style={{ color: 'var(--text3)' }}
            >
              Register a new gym member
            </p>

            <form
              onSubmit={handleSubmit((d) =>
                createMutation.mutate(d)
              )}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">
                    First Name *
                  </label>

                  <input
                    className="input"
                    {...register(
                      'first_name',
                      {
                        required: true,
                      }
                    )}
                    placeholder="Kwame"
                  />
                </div>

                <div>
                  <label className="label">
                    Last Name *
                  </label>

                  <input
                    className="input"
                    {...register(
                      'last_name',
                      {
                        required: true,
                      }
                    )}
                    placeholder="Asante"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">
                    Phone *
                  </label>

                  <input
                    className="input"
                    {...register(
                      'phone',
                      {
                        required: true,
                      }
                    )}
                    placeholder="+233 24 000 0000"
                  />
                </div>

                <div>
                  <label className="label">
                    Email
                  </label>

                  <input
                    className="input"
                    {...register('email')}
                    placeholder="email@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">
                    Plan
                  </label>

                  <select
                    className="input"
                    {...register('plan_id')}
                  >
                    <option value="">
                      No plan
                    </option>

                    {plans.map((p: any) => (
                      <option
                        key={p.id}
                        value={p.id}
                      >
                        {p.name} — ₵
                        {p.price}/mo
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">
                    Gender
                  </label>

                  <select
                    className="input"
                    {...register('gender')}
                  >
                    <option value="">
                      Select...
                    </option>

                    <option value="MALE">
                      Male
                    </option>

                    <option value="FEMALE">
                      Female
                    </option>

                    <option value="OTHER">
                      Other
                    </option>
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label className="label">
                  Emergency Contact
                </label>

                <input
                  className="input"
                  {...register(
                    'emergency_name'
                  )}
                  placeholder="Full name"
                />
              </div>

              <div className="mb-4">
                <label className="label">
                  Emergency Phone
                </label>

                <input
                  className="input"
                  {...register(
                    'emergency_phone'
                  )}
                  placeholder="+233 24 000 0000"
                />
              </div>

              <div
                className="flex flex-col-reverse sm:flex-row gap-3 justify-end pt-4 border-t"
                style={{
                  borderColor:
                    'var(--border)',
                }}
              >
                <button
                  type="button"
                  className="btn-ghost w-full sm:w-auto"
                  onClick={() =>
                    setShowModal(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn-primary w-full sm:w-auto"
                  disabled={
                    createMutation.isPending
                  }
                >
                  {createMutation.isPending
                    ? 'Saving...'
                    : 'Register Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}