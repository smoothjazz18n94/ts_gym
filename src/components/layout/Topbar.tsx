// src/components/layout/Topbar.tsx
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard', '/members': 'Members', '/checkin': 'Check-In',
  '/plans': 'Membership Plans', '/payments': 'Payments', '/trainers': 'Trainers',
  '/notifications': 'Alerts', '/settings': 'Settings',
};

export default function Topbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const title = TITLES[pathname] || Object.entries(TITLES).find(([k]) => pathname.startsWith(k))?.[1] || 'GymFlow Pro';

  const handleLogout = async () => {
    await supabase.auth.signOut();
    logout();
    navigate('/login');
    toast.success('Logged out');
  };

  const initials = user?.email?.slice(0, 2).toUpperCase() || 'GF';

  return (
    <header className="h-16 flex items-center gap-4 px-6 border-b flex-shrink-0"
            style={{ background: 'var(--bg2)', borderColor: 'var(--border)' }}>
      <h1 className="font-display text-lg font-bold">{title}</h1>
      <div className="ml-auto flex items-center gap-3">
        <button onClick={() => navigate('/notifications')}
          className="relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors"
          style={{ background: 'var(--bg3)', borderColor: 'var(--border2)', color: 'var(--text2)' }}>
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full border-2"
                style={{ background: 'var(--red)', borderColor: 'var(--bg2)' }} />
        </button>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold font-display"
             style={{ background: 'linear-gradient(135deg,var(--purple),var(--cyan))' }}>
          {initials}
        </div>
        <button onClick={handleLogout} className="btn-ghost py-1.5 px-3 text-xs">
          <LogOut size={13} /> Logout
        </button>
      </div>
    </header>
  );
}
