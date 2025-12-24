/**
 * TabShell Component
 * 
 * Provides consistent page chrome (background, header) for Learning/Theory tabs
 * while preserving each tab's unique content and functionality.
 */

import React, { ReactNode } from 'react';
import { getTabTheme, getLayoutClasses, type TabLayoutPreset } from './tabTheme';

export interface TabShellProps {
  /** Tab identifier (must match TAB_THEMES key) */
  tab: string;
  
  /** Main content to render */
  children: ReactNode;
  
  /** Optional subtitle below main title */
  subtitle?: string;
  
  /** Optional content to render in the header's right side */
  rightSlot?: ReactNode;
  
  /** Override default layout preset */
  layoutOverride?: TabLayoutPreset;
  
  /** Additional className for the main content wrapper */
  contentClassName?: string;
}

export const TabShell: React.FC<TabShellProps> = ({
  tab,
  children,
  subtitle,
  rightSlot,
  layoutOverride,
  contentClassName = '',
}) => {
  const theme = getTabTheme(tab);
  
  // Fallback if theme not found - render children without shell
  if (!theme) {
    console.warn(`[TabShell] No theme found for tab: ${tab}`);
    return <>{children}</>;
  }
  
  const Icon = theme.icon;
  const layoutClasses = getLayoutClasses(layoutOverride || theme.preset);
  
  return (
    <div className="min-h-screen w-full relative">
      {/* Page Background */}
      <div className={`fixed inset-0 ${theme.pageBg} -z-10`} />
      
      {/* Optional Texture */}
      {theme.texture && (
        <div
          className="fixed inset-0 -z-10"
          style={{ background: theme.texture }}
        />
      )}
      
      {/* Optional Glow for sacred/special tabs */}
      {theme.glow && (
        <div
          className="fixed inset-0 -z-10 pointer-events-none"
          style={{ boxShadow: `inset ${theme.glow}` }}
        />
      )}
      
      {/* Main Content Container */}
      <div className={`relative z-0 ${layoutClasses}`}>
        {/* Header Section */}
        <header
          className={`sticky top-0 z-20 bg-gradient-to-r ${theme.headerBg} backdrop-blur-md border-b border-${theme.accent}/10 mb-8`}
          style={{
            boxShadow: `0 4px 24px rgba(0,0,0,0.3)`,
          }}
        >
          <div className="flex items-center justify-between py-4 sm:py-6 px-4 sm:px-0">
            {/* Left: Icon + Title */}
            <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
              {/* Icon Badge */}
              <div
                className={`p-2 sm:p-2.5 rounded-lg bg-${theme.accent}/10 border border-${theme.accent}/20 flex-shrink-0`}
              >
                <Icon className={`w-5 h-5 sm:w-6 sm:h-6 text-${theme.accent}`} />
              </div>
              
              {/* Title + Subtitle */}
              <div className="min-w-0 flex-1">
                <h1 className={`text-2xl sm:text-3xl font-bold text-${theme.accent} truncate`}>
                  {theme.label}
                </h1>
                {subtitle && (
                  <p className="text-sm sm:text-base text-slate-400 mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            
            {/* Right: Optional slot for actions/controls */}
            {rightSlot && (
              <div className="flex-shrink-0 ml-4">
                {rightSlot}
              </div>
            )}
          </div>
        </header>
        
        {/* Main Content */}
        <main className={`pb-12 sm:pb-16 ${contentClassName}`}>
          {children}
        </main>
      </div>
    </div>
  );
};
