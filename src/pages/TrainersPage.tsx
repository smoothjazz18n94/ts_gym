// src/pages/TrainersPage.tsx

import { useState } from 'react';

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';

import { trainersApi } from '@/lib/supabase';

import toast from 'react-hot-toast';

const COLORS = [
  ['#8b5cf620', '#a78bfa'],
  ['#06b6d420', '#22d3ee'],
  ['#22c55e20', '#4ade80'],
  ['#f59e0b20', '#fbbf24'],
  ['#ef444420', '#f87171'],
  ['#ec489920', '#f472b6'],
];

export default function TrainersPage() {
  const qc = useQueryClient();

  const [showModal, setShowModal] =
    useState(false);

  const {
    register,
    handleSubmit,
    reset,
  } = useForm();

  const {
    data: res,
    isLoading,
  } = useQuery({
    queryKey: ['trainers'],
    queryFn: trainersApi.list,
  });

  const trainers = res?.data ?? [];

  const create = useMutation({
    mutationFn: (d: any) =>
      trainersApi.create({
        ...d,

        specializations:
          d.specializations
            .split(',')
            .map((s: string) =>
              s.trim()
            )
            .filter(Boolean),

        is_active: true,

        is_full_time:
          d.is_full_time === 'true',
      }),

    onSuccess: () => {
      toast.success('Trainer added!');

      qc.invalidateQueries({
        queryKey: ['trainers'],
      });

      setShowModal(false);
      reset();
    },

    onError: (e: any) =>
      toast.error(e.message),
  });

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold">
            Trainers
          </h1>

          <p
            className="text-sm mt-1"
            style={{ color: 'var(--text3)' }}
          >
            Manage your coaching
            team
          </p>
        </div>

        <button
          className="btn-primary w-full sm:w-auto"
          onClick={() =>
            setShowModal(true)
          }
        >
          <Plus size={15} />
          Add Trainer
        </button>
      </div>

      {/* LOADING */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array(6)
            .fill(0)
            .map((_, i) => (
              <div
                key={i}
                className="card animate-pulse h-52"
              />
            ))}
        </div>
      ) : trainers.length === 0 ? (
        /* EMPTY */
        <div
          className="card text-center py-16"
          style={{
            color: 'var(--text3)',
          }}
        >
          No trainers yet. Add your
          first trainer!
        </div>
      ) : (
        /* GRID */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {trainers.map(
            (
              t: any,
              i: number
            ) => {
              const [bg, text] =
                COLORS[
                  i % COLORS.length
                ];

              return (
                <motion.div
                  key={t.id}
                  initial={{
                    opacity: 0,
                    y: 16,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay:
                      i * 0.07,
                  }}
                  className="card text-center hover:-translate-y-1 transition-transform cursor-pointer min-w-0"
                >
                  <div
                    className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center text-xl font-bold font-display flex-shrink-0"
                    style={{
                      background:
                        bg,
                      color: text,
                    }}
                  >
                    {t.first_name[0]}
                    {t.last_name[0]}
                  </div>

                  <div className="font-display font-bold text-base mb-1 break-words">
                    {t.first_name}{' '}
                    {t.last_name}
                  </div>

                  <div
                    className="text-xs mb-3 break-words"
                    style={{
                      color:
                        'var(--text3)',
                    }}
                  >
                    {t.specializations
                      ?.slice(0, 2)
                      .join(' · ')}
                  </div>

                  <div className="flex justify-center gap-2 flex-wrap">
                    {t.specializations
                      ?.slice(0, 2)
                      .map(
                        (
                          s: string,
                          j: number
                        ) => (
                          <span
                            key={j}
                            className="pill-purple text-xs break-words"
                          >
                            {s}
                          </span>
                        )
                      )}
                  </div>

                  <div
                    className="mt-3 pt-3 border-t flex justify-center gap-1"
                    style={{
                      borderColor:
                        'var(--border)',
                    }}
                  >
                    <span
                      className="text-xs px-2 py-1 rounded-full whitespace-nowrap"
                      style={{
                        background:
                          t.is_full_time
                            ? 'rgba(34,197,94,0.1)'
                            : 'rgba(245,158,11,0.1)',

                        color:
                          t.is_full_time
                            ? 'var(--green)'
                            : 'var(--amber)',
                      }}
                    >
                      {t.is_full_time
                        ? 'Full-time'
                        : 'Part-time'}
                    </span>
                  </div>
                </motion.div>
              );
            }
          )}
        </div>
      )}

      {/* MODAL */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() =>
            setShowModal(false)
          }
        >
          <div
            className="rounded-2xl border p-5 sm:p-7 w-full max-w-md max-h-[90vh] overflow-y-auto"
            style={{
              background: 'var(--bg3)',
              borderColor:
                'var(--border2)',
            }}
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <h2 className="font-display text-xl font-bold mb-5">
              Add Trainer
            </h2>

            <form
              onSubmit={handleSubmit(
                (d) =>
                  create.mutate(d)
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
                    placeholder="Emmanuel"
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
                    placeholder="Koffi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">
                    Email *
                  </label>

                  <input
                    className="input"
                    type="email"
                    {...register(
                      'email',
                      {
                        required: true,
                      }
                    )}
                    placeholder="trainer@gym.io"
                  />
                </div>

                <div>
                  <label className="label">
                    Phone
                  </label>

                  <input
                    className="input"
                    {...register(
                      'phone'
                    )}
                    placeholder="+233 24 000 0000"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="label">
                  Specializations
                  (comma separated)
                </label>

                <input
                  className="input"
                  {...register(
                    'specializations'
                  )}
                  placeholder="Strength, CrossFit, HIIT"
                />
              </div>

              <div className="mb-6">
                <label className="label">
                  Employment Type
                </label>

                <select
                  className="input"
                  {...register(
                    'is_full_time'
                  )}
                >
                  <option value="true">
                    Full-time
                  </option>

                  <option value="false">
                    Part-time
                  </option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3 justify-end">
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
                    create.isPending
                  }
                >
                  {create.isPending
                    ? 'Saving...'
                    : 'Add Trainer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}