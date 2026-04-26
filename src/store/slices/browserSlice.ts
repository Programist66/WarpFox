import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Tab {
  id: string;
  url: string;
  title: string;
  favicon?: string;
  isLoading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
}

interface BrowserState {
  tabs: Tab[];
  activeTabId: string;
  bookmarks: any[];
  history: any[];
}

const initialState: BrowserState = {
  tabs: [
    {
      id: '1',
      url: 'https://www.google.com',
      title: 'Новая вкладка',
      isLoading: false,
      canGoBack: false,
      canGoForward: false,
    },
  ],
  activeTabId: '1',
  bookmarks: [],
  history: [],
};

const browserSlice = createSlice({
  name: 'browser',
  initialState,
  reducers: {
    addTab: (state, action: PayloadAction<Tab>) => {
      state.tabs.push(action.payload);
      state.activeTabId = action.payload.id;
    },
    closeTab: (state, action: PayloadAction<string>) => {
      state.tabs = state.tabs.filter(tab => tab.id !== action.payload);
      if (state.activeTabId === action.payload) {
        state.activeTabId = state.tabs[state.tabs.length - 1]?.id || '';
      }
    },
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTabId = action.payload;
    },
    updateTab: (state, action: PayloadAction<{ id: string; updates: Partial<Tab> }>) => {
      const tab = state.tabs.find(t => t.id === action.payload.id);
      if (tab) {
        Object.assign(tab, action.payload.updates);
      }
    },
    addBookmark: (state, action: PayloadAction<any>) => {
      state.bookmarks.push(action.payload);
    },
    removeBookmark: (state, action: PayloadAction<string>) => {
      state.bookmarks = state.bookmarks.filter(b => b.url !== action.payload);
    },
    addHistory: (state, action: PayloadAction<any>) => {
      state.history.unshift(action.payload);
    },
    clearHistory: (state) => {
      state.history = [];
    },
  },
});

export const {
  addTab,
  closeTab,
  setActiveTab,
  updateTab,
  addBookmark,
  removeBookmark,
  addHistory,
  clearHistory,
} = browserSlice.actions;

export default browserSlice.reducer;