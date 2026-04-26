import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Download {
  id: string;
  filename: string;
  url: string;
  path: string;
  size: number;
  progress: number;
  status: 'pending' | 'downloading' | 'completed' | 'failed' | 'paused';
  timestamp: string;
}

interface DownloadsState {
  items: Download[];
  activeDownloads: number;
}

const initialState: DownloadsState = {
  items: [],
  activeDownloads: 0,
};

const downloadsSlice = createSlice({
  name: 'downloads',
  initialState,
  reducers: {
    addDownload: (state, action: PayloadAction<Download>) => {
      state.items.unshift(action.payload);
      if (action.payload.status === 'downloading') {
        state.activeDownloads++;
      }
    },
    updateDownload: (state, action: PayloadAction<{ id: string; updates: Partial<Download> }>) => {
      const download = state.items.find(d => d.id === action.payload.id);
      if (download) {
        const oldStatus = download.status;
        Object.assign(download, action.payload.updates);
        
        if (oldStatus === 'downloading' && download.status !== 'downloading') {
          state.activeDownloads--;
        } else if (oldStatus !== 'downloading' && download.status === 'downloading') {
          state.activeDownloads++;
        }
      }
    },
    removeDownload: (state, action: PayloadAction<string>) => {
      const download = state.items.find(d => d.id === action.payload);
      if (download && download.status === 'downloading') {
        state.activeDownloads--;
      }
      state.items = state.items.filter(d => d.id !== action.payload);
    },
    clearCompleted: (state) => {
      state.items = state.items.filter(d => d.status !== 'completed');
    },
  },
});

export const { addDownload, updateDownload, removeDownload, clearCompleted } = downloadsSlice.actions;
export default downloadsSlice.reducer;