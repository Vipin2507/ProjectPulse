import { create } from 'zustand';
import type { ProjectFilter } from '@/lib/constants';
import { todayIsoDate } from '@/lib/asOn';

interface UiState {
  asOnDate: string;
  setAsOnDate: (d: string) => void;
  projectFilter: ProjectFilter;
  setProjectFilter: (f: ProjectFilter) => void;
  projectSearch: string;
  setProjectSearch: (s: string) => void;
  lastProjectId: string | null;
  setLastProjectId: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  asOnDate: todayIsoDate(),
  setAsOnDate: (asOnDate) => set({ asOnDate }),
  projectFilter: 'All',
  setProjectFilter: (projectFilter) => set({ projectFilter }),
  projectSearch: '',
  setProjectSearch: (projectSearch) => set({ projectSearch }),
  lastProjectId: null,
  setLastProjectId: (lastProjectId) => set({ lastProjectId }),
}));
