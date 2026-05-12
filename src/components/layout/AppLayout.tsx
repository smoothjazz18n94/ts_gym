// src/components/layout/AppLayout.tsx
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar expanded={expanded} onToggle={() => setExpanded(v => !v)} />
      <div className="flex flex-col flex-1 overflow-hidden transition-all duration-300"
           style={{ marginLeft: expanded ? 220 : 72 }}>
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
