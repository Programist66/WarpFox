import { configureStore } from '@reduxjs/toolkit';
import browserReducer from './slices/browserSlice';
import settingsReducer from './slices/settingsSlice';
import downloadsReducer from './slices/downloadSlice';

export const store = configureStore({
  reducer: {
    browser: browserReducer,
    settings: settingsReducer,
    downloads: downloadsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;