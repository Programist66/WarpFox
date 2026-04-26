import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
  theme: 'dark' | 'light' | 'system';
  animations: boolean;
  blur: boolean;
  notifications: {
    desktop: boolean;
    sound: boolean;
    updates: boolean;
    security: boolean;
  };
}

const initialState: SettingsState = {
  theme: 'dark',
  animations: true,
  blur: true,
  notifications: {
    desktop: true,
    sound: false,
    updates: true,
    security: true,
  },
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'dark' | 'light' | 'system'>) => {
      state.theme = action.payload;
    },
    toggleAnimations: (state) => {
      state.animations = !state.animations;
    },
    toggleBlur: (state) => {
      state.blur = !state.blur;
    },
    updateNotificationSettings: (state, action: PayloadAction<Partial<SettingsState['notifications']>>) => {
      state.notifications = { ...state.notifications, ...action.payload };
    },
  },
});

export const { setTheme, toggleAnimations, toggleBlur, updateNotificationSettings } = settingsSlice.actions;
export default settingsSlice.reducer;