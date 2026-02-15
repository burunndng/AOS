export const DBTPrivacy = {
  saveSensitive(key: string, data: unknown, expiryHours: number = 720): void {
    const wrapped = {
      data,
      expiresAt: Date.now() + expiryHours * 60 * 60 * 1000,
      v: 1,
    };
    localStorage.setItem(key, JSON.stringify(wrapped));
  },

  loadSensitive<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const wrapped = JSON.parse(raw);
      if (wrapped.expiresAt && Date.now() > wrapped.expiresAt) {
        localStorage.removeItem(key);
        return null;
      }
      return wrapped.data as T;
    } catch {
      return null;
    }
  },

  clearAllDBTData(): void {
    Object.keys(localStorage)
      .filter(k => k.startsWith('aura-dbt-'))
      .forEach(k => localStorage.removeItem(k));
  },
};
