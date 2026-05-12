// src/components/layout/Sidebar.tsx
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, QrCode, CreditCard, Wallet, Dumbbell, Bell, Settings, ChevronRight, ChevronLeft } from 'lucide-react';

const NAV = [
  { label: 'Main', section: true },
  { to: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/members',       icon: Users,            label: 'Members' },
  { to: '/checkin',       icon: QrCode,           label: 'Check-In' },
  { to: '/plans',         icon: CreditCard,       label: 'Plans' },
  { to: '/payments',      icon: Wallet,           label: 'Payments' },
  { label: 'Manage', section: true },
  { to: '/trainers',      icon: Dumbbell,         label: 'Trainers' },
  { to: '/notifications', icon: Bell,             label: 'Alerts', dot: true },
  { to: '/settings',      icon: Settings,         label: 'Settings' },
];

export default function Sidebar({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) {
  return (
    <>
      <nav className="fixed left-0 top-0 bottom-0 z-50 flex flex-col border-r transition-all duration-300"
           style={{ width: expanded ? 220 : 72, background: 'var(--bg2)', borderColor: 'var(--border)' }}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
               style={{ background: 'var(--accent)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#0a0a0f" strokeWidth="2.5" strokeLinecap="round" className="w-5 h-5">
              <path d="M6 4v16M18 4v16M6 12h12M3 8h3M18 8h3M3 16h3M18 16h3" />
            </svg>
          </div>
          {expanded && <span className="font-display font-extrabold text-lg whitespace-nowrap" style={{ color: 'var(--accent)' }}>GymFlow Pro</span>}
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto py-3 px-2">
          {NAV.map((item, i) => {
            if ('section' in item && item.section) {
              return expanded ? (
                <div key={i} className="text-xs font-semibold uppercase tracking-widest px-2 pt-4 pb-1" style={{ color: 'var(--text3)' }}>{item.label}</div>
              ) : <div key={i} className="py-1" />;
            }
            if (!item.to) return null;
            const Icon = item.icon!;
            return (
              <NavLink key={item.to} to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-all mb-0.5 ${isActive ? 'text-[var(--accent)]' : 'text-[var(--text3)] hover:text-[var(--text2)]'}`
                }
                style={({ isActive }) => ({ background: isActive ? 'rgba(200,255,0,0.08)' : 'transparent' })}
              >
                <div className="relative w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0">
                  <Icon size={18} />
                  {item.dot && !expanded && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: 'var(--red)', border: '2px solid var(--bg2)' }} />
                  )}
                </div>
                {expanded && <span className="text-sm font-medium">{item.label}</span>}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Toggle */}
      <button onClick={onToggle}
        className="fixed z-50 w-5 h-9 flex items-center justify-center rounded-r-lg border-y border-r cursor-pointer transition-all duration-300"
        style={{ left: expanded ? 208 : 60, top: '50%', transform: 'translateY(-50%)', background: 'var(--bg3)', borderColor: 'var(--border2)', color: 'var(--text3)' }}>
        {expanded ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
      </button>
    </>
  );
}
