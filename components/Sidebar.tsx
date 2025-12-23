import React from 'react';

type SidebarProps = {
  open: boolean;
  onClose?: () => void;
  className?: string;
};

const Sidebar: React.FC<SidebarProps> = ({ open, onClose = () => {}, className = '' }) => {
  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-40 transition-opacity duration-200 md:hidden ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        aria-hidden={!open}
        onClick={onClose}
      />

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-900 text-slate-100 shadow-lg transition-transform duration-200 md:static md:translate-x-0 md:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'} ${className}`}
        aria-hidden={false}
        aria-label="Main navigation"
      >
        <div className="h-full overflow-y-auto py-6 px-4">
          {/* Logo / Brand */}
          <div className="mb-6 flex items-center justify-between md:hidden">
            <span className="text-xl font-bold">AOS</span>
            <button
              aria-label="Close menu"
              className="p-2 rounded hover:bg-slate-800"
              onClick={onClose}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation — replace with your nav */}
          <nav className="space-y-2">
            <button className="block rounded px-3 py-2 hover:bg-slate-800 w-full text-left">Dashboard</button>
            <button className="block rounded px-3 py-2 hover:bg-slate-800 w-full text-left">Visualizations</button>
            <button className="block rounded px-3 py-2 hover:bg-slate-800 w-full text-left">Settings</button>
            {/* ... */}
          </nav>

          {/* Optional bottom content */}
          <div className="mt-8 text-xs text-slate-400">Body • Mind • Spirit • Shadow</div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
