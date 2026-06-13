import { create } from 'zustand';
import { warningApi } from '../api/warning';
import { WarningItem, WarningSummary } from '../types/warning';

interface WarningState {
  warnings: WarningItem[];
  summary: WarningSummary | null;
  fetchWarnings: () => Promise<void>;
  fetchSummary: () => Promise<void>;
}

export const useWarningStore = create<WarningState>((set) => ({
  warnings: [],
  summary: null,
  async fetchWarnings() {
    set({ warnings: await warningApi.list() });
  },
  async fetchSummary() {
    set({ summary: await warningApi.summary() });
  }
}));
