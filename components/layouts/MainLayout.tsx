import React, { useState } from 'react';
import Sidebar from '../Sidebar';

type MainLayoutProps = {
  children: React.ReactNode;
};

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-slate-900/75 backdrop-blur-md border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Hamburger (mobile only) */}
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md hover:bg-slate-800 md:hidden"
              aria-controls="main-sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <span className="sr-only">Open menu</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Brand (always visible) */}
            <div className="text-lg font-semibold">AOS</div>
          </div>

          {/* Right side header actions */}
          <div className="flex items-center gap-3">
            {/* add header buttons here */}
          </div>
        </div>
      </header>

      {/* Layout body: sidebar + main content */}
      <div className="flex">
        {/* Sidebar: visible at md+, slide-in on mobile */}
        <div id="main-sidebar" className="hidden md:block md:flex-shrink-0">
          <Sidebar open={true} onClose={() => {}} />
        </div>

        {/* Mobile Sidebar instance (controlled) */}
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} className="md:hidden" />

        {/* Main content */}
        <main className="flex-1 p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
