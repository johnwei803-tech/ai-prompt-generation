import { QuotaStats } from "../types";

const STORAGE_KEY = 'promptmaster_quota_stats';
const DAY_IN_MS = 86400 * 1000;
const MINUTE_IN_MS = 60 * 1000;

// Default Free Tier Limits (Approximate)
// Gemini 3 Pro Preview is often very strict (2 RPM).
// Flash is higher (15 RPM).
export const FREE_TIER_LIMITS = {
  RPM: 15,
  RPD: 1500
};

class QuotaService {
  private stats: QuotaStats;
  private listeners: ((stats: QuotaStats) => void)[] = [];

  constructor() {
    this.stats = this.loadStats();
    // Check reset on init
    this.checkReset();
  }

  private loadStats(): QuotaStats {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return { rpm: 0, rpd: 0, lastRequestTime: Date.now() };
  }

  private saveStats() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stats));
    this.notifyListeners();
  }

  private checkReset() {
    const now = Date.now();
    let changed = false;

    // Reset RPM if more than 1 minute has passed since last request
    if (now - this.stats.lastRequestTime > MINUTE_IN_MS) {
      // CRITICAL FIX: Only flag as changed if it wasn't already 0
      // This prevents infinite recursion loops where getStats() -> checkReset() -> saveStats() -> getStats()...
      if (this.stats.rpm > 0) {
        this.stats.rpm = 0;
        changed = true;
      }
    }

    // Reset RPD if it's a new day
    const lastDate = new Date(this.stats.lastRequestTime).toDateString();
    const todayDate = new Date(now).toDateString();

    if (lastDate !== todayDate) {
      if (this.stats.rpd > 0) {
        this.stats.rpd = 0;
        changed = true;
      }
    }

    if (changed) {
      this.saveStats();
    }
  }

  public increment() {
    // We intentionally don't call checkReset here to avoid double-save,
    // but we need to ensure the logic handles the window correctly.
    // Actually, calling checkReset first is safe now that recursion is fixed.
    this.checkReset();
    
    this.stats.rpm += 1;
    this.stats.rpd += 1;
    this.stats.lastRequestTime = Date.now();
    this.saveStats();
  }

  public getStats(): QuotaStats {
    this.checkReset(); // Ensure data is fresh before displaying
    return { ...this.stats };
  }

  public subscribe(listener: (stats: QuotaStats) => void) {
    this.listeners.push(listener);
    listener(this.getStats()); // Initial call
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l(this.getStats()));
  }
}

export const quotaService = new QuotaService();