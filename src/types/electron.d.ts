export {};

declare global {
  interface Window {
    electron: {
      // Window controls
      minimize: () => Promise<void>;
      maximize: () => Promise<void>;
      close: () => Promise<void>;
      
      // Downloads
      downloadFile: (url: string, filename: string) => Promise<{ success: boolean; path?: string; size?: number; error?: string }>;
      saveDownload: (info: any) => Promise<boolean>;
      getDownloads: () => Promise<any[]>;
      
      // External
      openExternal: (url: string) => Promise<void>;
      
      // AdBlock
      setAdBlock: (enabled: boolean) => Promise<boolean>;
      getAdBlockStats: () => Promise<{ enabled: boolean; rulesCount: number }>;
      
      // Proxy
      setProxy: (settings: ProxySettings) => Promise<boolean>;
      getProxy: () => Promise<ProxySettings>;
      
      // Whitelist & Bypass
      getWhitelist: () => Promise<string[]>;
      setWhitelist: (list: string[]) => Promise<boolean>;
      setBypass: (enabled: boolean) => Promise<boolean>;
      getBypass: () => Promise<boolean>;
      
      // VPN
      setVPN: (config: any) => Promise<boolean>;
      getVPN: () => Promise<{ config: any; enabled: boolean }>;
      
      // History
      getHistory: (filter?: { limit?: number; search?: string }) => Promise<any[]>;
      saveHistory: (item: any) => Promise<boolean>;
      clearHistory: () => Promise<boolean>;
      
      // Bookmarks
      getBookmarks: () => Promise<any[]>;
      setBookmarks: (bookmarks: any[]) => Promise<boolean>;
      
      // Subscription
      checkSubscription: (userId: string) => Promise<any>;
      setSubscription: (data: any) => Promise<boolean>;
      
      // Events
      on: (channel: string, callback: (...args: any[]) => void) => void;
      removeAllListeners: (channel: string) => void;
    };
  }
}

interface ProxySettings {
  enabled: boolean;
  mode: 'none' | 'vpn' | 'tor' | 'http';
  httpProxy?: string;
  spoofWebRTC: boolean;
}