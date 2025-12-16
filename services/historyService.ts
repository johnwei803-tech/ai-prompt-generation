
import { HistoryItem } from "../types";

const HISTORY_KEY = 'promptmaster_history_v1';
const MAX_HISTORY_ITEMS = 50;

export const historyService = {
  getHistory(): HistoryItem[] {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to load history", e);
      return [];
    }
  },

  addHistory(item: Omit<HistoryItem, 'id' | 'timestamp'>): void {
    const history = this.getHistory();
    const newItem: HistoryItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };

    // Add to beginning, limit size
    const updatedHistory = [newItem, ...history].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  },

  deleteHistory(id: string): HistoryItem[] {
    const history = this.getHistory();
    const updatedHistory = history.filter(item => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
    return updatedHistory;
  },

  clearHistory(): void {
    localStorage.removeItem(HISTORY_KEY);
  }
};
