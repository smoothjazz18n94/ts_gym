// src/pages/PlansPage.tsx

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { plansApi } from '@/lib/supabase';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function PlansPage() {
  const qc = useQueryClient();

  const [showModal, setShowModal] =
    useState(false);

  const { data: res } = useQuery({
    queryKey: ['plans'],
    queryFn: plansApi.list,
  });

  const plans = res?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
  } = useForm();

  const create = useMutation({
    mutationFn: (d: any) =>
      plansApi.create({
        ...d,
        price: Number(d.price),
        duration_days: Number(
          d.duration_days
        ),
        features: d.features
          .split('\n')
          .filter(Boolean),
        is_active: true,
      }),

    onSuccess: () => {
      toast.success('Plan created!');

      qc.invalidateQueries({
        queryKey: ['plans'],
      });

      setShowModal(false);
      reset();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      plansApi.delete(id),

    onSuccess: () => {
      toast.success('Plan removed');

      qc.invalidateQueries({
        queryKey: ['plans'],
      });
    },
  });

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold">
            Membership Plans
          </h1>

          <p
            className="text-sm mt-1"
            style={{ color: 'var(--text3)' }}
          >
            Manage pricing tiers
          </p>
        </div>

        <button
          className="btn-primary w-full sm:w-auto"
          onClick={() =>
            setShowModal(true)
          }
        >
          <Plus size={15} />
          New Plan
        </button>
      </div>

      {/* PLANS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {plans.map(
          (plan: any, i: number) => (
            <motion.div
              key={plan.id}
              initial={{
                opacity: 0,
                y: 16,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: i * 0.07,
              }}
              className="card relative overflow-hidden hover:-translate-y-1 transition-transform min-w-0"
              style={{
                borderColor:
                  (plan.color ||
                    '#8b5cf6') + '44',
              }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-0.5"
                style={{
                  background:
                    plan.color ||
                    'var(--purple)',
                }}
              />

              <div
                className="font-display text-base font-bold mb-1 break-words"
                style={{
                  color:
                    plan.color ||
                    'var(--purple)',
                }}
              >
                {plan.name}
              </div>

              <div
                className="text-xs mb-3 break-words"
                style={{
                  color: 'var(--text3)',
                }}
              >
                {plan.description}
              </div>

              <div className="font-display text-3xl font-extrabold mb-0.5 break-words">
                ₵
                {Number(
                  plan.price
                ).toLocaleString()}
              </div>

              <div
                className="text-xs mb-4"
                style={{
                  color: 'var(--text3)',
                }}
              >
                / {plan.duration_days}{' '}
                days
              </div>

              <ul className="flex flex-col gap-2 mb-4">
                {plan.features?.map(
                  (
                    f: string,
                    j: number
                  ) => (
                    <li
                      key={j}
                      className="flex items-start gap-2 text-xs break-words"
                      style={{
                        color:
                          'var(--text2)',
                      }}
                    >
                      <Check
                        size={12}
                        className="mt-0.5 flex-shrink-0"
                        style={{
                          color:
                            'var(--green)',
                        }}
                      />

                      <span className="break-words">
                        {f}
                      </span>
                    </li>
                  )
                )}
              </ul>

              <button
                onClick={() =>
                  confirm(
                    'Remove plan?'
                  ) &&
                  remove.mutate(plan.id)
                }
                className="w-full py-2 text-xs font-semibold rounded-xl border transition-all"
                style={{
                  borderColor:
                    'var(--red)',
                  color: 'var(--red)',
                }}
              >
                Remove
              </button>
            </motion.div>
          )
        )}
      </div>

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
              New Membership Plan
            </h2>

            <form
              onSubmit={handleSubmit(
                (d) =>
                  create.mutate(d)
              )}
            >
              <div className="mb-4">
                <label className="label">
                  Plan Name *
                </label>

                <input
                  className="input"
                  {...register('name', {
                    required: true,
                  })}
                  placeholder="Premium"
                />
              </div>

              <div className="mb-4">
                <label className="label">
                  Description
                </label>

                <input
                  className="input"
                  {...register(
                    'description'
                  )}
                  placeholder="All-inclusive membership"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">
                    Price (₵) *
                  </label>

                  <input
                    className="input"
                    type="number"
                    {...register(
                      'price',
                      {
                        required: true,
                      }
                    )}
                    placeholder="850"
                  />
                </div>

                <div>
                  <label className="label">
                    Duration (days) *
                  </label>

                  <input
                    className="input"
                    type="number"
                    {...register(
                      'duration_days',
                      {
                        required: true,
                      }
                    )}
                    placeholder="30"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="label">
                  Color
                </label>

                <input
                  className="input"
                  {...register('color')}
                  placeholder="#8b5cf6"
                  defaultValue="#8b5cf6"
                />
              </div>

              <div className="mb-6">
                <label className="label">
                  Features (one per
                  line)
                </label>

                <textarea
                  className="input"
                  rows={4}
                  {...register(
                    'features'
                  )}
                  placeholder={`Gym floor access
Group classes
Trainer consult`}
                />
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
                    ? 'Creating...'
                    : 'Create Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}