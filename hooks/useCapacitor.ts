import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

export function useCapacitorBackButton(onBack: () => boolean) {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let listener: { remove: () => void } | null = null;
    CapApp.addListener('backButton', ({ canGoBack }) => {
      // Let app handle back if it can, otherwise exit
      const handled = onBack();
      if (!handled && !canGoBack) {
        CapApp.exitApp();
      }
    }).then(h => { listener = h; });

    return () => { listener?.remove(); };
  }, [onBack]);
}

export function useCapacitorBootstrap() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    // Style status bar for Alchemical Void theme
    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#0c0a09' }).catch(() => {});

    // Hide splash once JS is ready
    SplashScreen.hide().catch(() => {});

    // Handle app URL open (deep links) if needed
    CapApp.addListener('appUrlOpen', (data) => {
      // Future: route deep links like auraos://wizard/IFS
      console.log('[Capacitor] appUrlOpen', data.url);
    });
  }, []);
}

export const isNative = Capacitor.isNativePlatform();
export const getPlatform = Capacitor.getPlatform; // 'android' | 'ios' | 'web'
