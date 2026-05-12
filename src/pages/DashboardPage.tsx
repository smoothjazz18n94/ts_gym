// src/pages/DashboardPage.tsx
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Users, UserCheck, Wallet, Clock } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  dashboardApi,
  paymentsApi,
  attendanceApi,
} from '@/lib/supabase';
import { format } from 'date-fns';

const MOCK_CHART = [
  { m: 'Jul', v: 128000 },
  { m: 'Aug', v: 143000 },
  { m: 'Sep', v: 156000 },
  { m: 'Oct', v: 139000 },
  { m: 'Nov', v: 162000 },
  { m: 'Dec', v: 171000 },
  { m: 'Jan', v: 158000 },
  { m: 'Feb', v: 184000 },
  { m: 'Mar', v: 177000 },
  { m: 'Apr', v: 192000 },
  { m: 'May', v: 168000 },
  { m: 'Jun', v: 171000 },
];

function KpiCard({
  label,
  value,
  sub,
  color,
  icon: Icon,
  delay,
}: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card relative overflow-hidden hover:-translate-y-0.5 transition-transform cursor-default min-w-0"
    >
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: color }}
      />

      <div
        className="absolute top-4 right-4 w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ background: color + '20' }}
      >
        <Icon size={18} style={{ color }} />
      </div>

      <div className="label mb-2 pr-12">{label}</div>

      <div className="font-display text-2xl sm:text-3xl font-extrabold mb-1 break-words">
        {value}
      </div>

      <div
        className="text-xs break-words"
        style={{ color: 'var(--text3)' }}
      >
        {sub}
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardApi.stats,
    refetchInterval: 30000,
  });

  const { data: monthRev } = useQuery({
    queryKey: ['month-revenue'],
    queryFn: paymentsApi.monthlyRevenue,
  });

  const { data: checkinsRes } = useQuery({
    queryKey: ['today-checkins'],
    queryFn: attendanceApi.today,
    refetchInterval: 10000,
  });

  const checkins = checkinsRes?.data ?? [];

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold">
          Dashboard
        </h2>

        <p
          className="text-sm mt-1"
          style={{ color: 'var(--text3)' }}
        >
          Welcome back — here's what's happening today.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Total Members"
          value={stats?.total ?? '—'}
          sub="All registered"
          color="var(--accent)"
          icon={Users}
          delay={0}
        />

        <KpiCard
          label="Active Members"
          value={stats?.active ?? '—'}
          sub="Currently active"
          color="var(--green)"
          icon={UserCheck}
          delay={0.07}
        />

        <KpiCard
          label="Monthly Revenue"
          value={`₵${Number(monthRev ?? 0).toLocaleString()}`}
          sub="This month"
          color="var(--purple)"
          icon={Wallet}
          delay={0.14}
        />

        <KpiCard
          label="Expiring Soon"
          value={stats?.expiring ?? '—'}
          sub="Next 7 days"
          color="var(--red)"
          icon={Clock}
          delay={0.21}
        />
      </div>

      {/* Charts + Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 mb-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card xl:col-span-3 min-w-0"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="section-title">Revenue Trend</div>

            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full w-fit"
              style={{
                background: 'rgba(34,197,94,0.1)',
                color: 'var(--green)',
              }}
            >
              Last 12 months
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[500px] sm:min-w-0">
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={MOCK_CHART}>
                  <defs>
                    <linearGradient
                      id="g"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--purple)"
                        stopOpacity={0.3}
                      />

                      <stop
                        offset="100%"
                        stopColor="var(--purple)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <XAxis
                    dataKey="m"
                    tick={{
                      fontSize: 11,
                      fill: 'var(--text3)',
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg)',
                      border: '1px solid var(--border2)',
                      borderRadius: 10,
                      fontSize: 12,
                    }}
                    formatter={(v: any) => [
                      `₵${Number(v).toLocaleString()}`,
                      'Revenue',
                    ]}
                  />

                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke="var(--purple)"
                    strokeWidth={2}
                    fill="url(#g)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card xl:col-span-2 min-w-0"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="section-title">
              Today's Check-Ins
            </div>

            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full w-fit"
              style={{
                background: 'rgba(34,197,94,0.1)',
                color: 'var(--green)',
              }}
            >
              {checkins.length} today
            </span>
          </div>

          <div
            className="flex flex-col divide-y"
            style={{ '--tw-divide-opacity': 1 } as any}
          >
            {checkins.length === 0 ? (
              <p
                className="text-sm py-6 text-center"
                style={{ color: 'var(--text3)' }}
              >
                No check-ins yet today
              </p>
            ) : (
              checkins.slice(0, 6).map((log: any) => (
                <div
                  key={log.id}
                  className="flex items-center gap-3 py-2.5 min-w-0"
                >
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{
                      background: 'rgba(34,197,94,0.1)',
                      color: 'var(--green)',
                    }}
                  >
                    {log.member?.first_name?.[0]}
                    {log.member?.last_name?.[0]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">
                      {log.member?.first_name}{' '}
                      {log.member?.last_name}
                    </div>

                    <div
                      className="text-xs truncate"
                      style={{ color: 'var(--text3)' }}
                    >
                      {log.member?.member_code}
                    </div>
                  </div>

                  <div
                    className="text-xs flex-shrink-0 whitespace-nowrap"
                    style={{ color: 'var(--text3)' }}
                  >
                    {format(new Date(log.timestamp), 'h:mm a')}
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Today Check-ins',
            val: stats?.todayCheckins ?? 0,
            pct: 72,
            color: 'var(--accent)',
          },
          {
            label: 'Active Rate',
            val: stats?.total
              ? `${Math.round(
                  ((stats.active ?? 0) / stats.total) * 100
                )}%`
              : '—',
            pct: 89,
            color: 'var(--green)',
          },
          {
            label: 'Expired',
            val: stats?.expired ?? 0,
            pct: 11,
            color: 'var(--red)',
          },
          {
            label: 'Expiring',
            val: stats?.expiring ?? 0,
            pct: 15,
            color: 'var(--amber)',
          },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.05 }}
            className="card p-4 min-w-0"
          >
            <div className="label mb-1 break-words">
              {s.label}
            </div>

            <div className="font-display text-2xl font-extrabold mb-2 break-words">
              {s.val}
            </div>

            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ background: 'var(--bg4)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${s.pct}%`,
                  background: s.color,
                }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}