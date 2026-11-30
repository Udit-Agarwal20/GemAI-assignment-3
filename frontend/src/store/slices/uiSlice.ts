import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { UIState, Theme, SidebarModule } from '@/types';

const getInitialTheme = (): Theme => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('synapse-theme') as Theme | null;
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
};

const initialState: UIState = {
  theme: getInitialTheme(),
  sidebarCollapsed: false,
  rightPanelOpen: true,
  commandPaletteOpen: false,
  activeModule: 'overview',
  activeConversationId: null,
  activeWorkspaceId: localStorage.getItem('synapse-workspace') || null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
      localStorage.setItem('synapse-theme', action.payload);
      document.documentElement.classList.toggle('light', action.payload === 'light');
    },
    toggleTheme: (state) => {
      const newTheme: Theme = state.theme === 'dark' ? 'light' : 'dark';
      state.theme = newTheme;
      localStorage.setItem('synapse-theme', newTheme);
      document.documentElement.classList.toggle('light', newTheme === 'light');
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setRightPanelOpen: (state, action: PayloadAction<boolean>) => {
      state.rightPanelOpen = action.payload;
    },
    toggleRightPanel: (state) => {
      state.rightPanelOpen = !state.rightPanelOpen;
    },
    setCommandPaletteOpen: (state, action: PayloadAction<boolean>) => {
      state.commandPaletteOpen = action.payload;
    },
    setActiveModule: (state, action: PayloadAction<SidebarModule>) => {
      state.activeModule = action.payload;
    },
    setActiveConversation: (state, action: PayloadAction<string | null>) => {
      state.activeConversationId = action.payload;
    },
    setActiveWorkspace: (state, action: PayloadAction<string | null>) => {
      state.activeWorkspaceId = action.payload;
      if (action.payload) {
        localStorage.setItem('synapse-workspace', action.payload);
      } else {
        localStorage.removeItem('synapse-workspace');
      }
    },
  },
});

export const {
  setTheme,
  toggleTheme,
  setSidebarCollapsed,
  toggleSidebar,
  setRightPanelOpen,
  toggleRightPanel,
  setCommandPaletteOpen,
  setActiveModule,
  setActiveConversation,
  setActiveWorkspace,
} = uiSlice.actions;

export default uiSlice.reducer;

