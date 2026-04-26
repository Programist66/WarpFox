import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box, CircularProgress, Typography, IconButton, Tooltip, Drawer, List, ListItem,
  ListItemIcon, ListItemText, Divider, Tabs, Tab, Menu, MenuItem, TextField,
  InputAdornment, Avatar, Chip, Badge, Button, LinearProgress, Dialog,
  DialogTitle, DialogContent, DialogActions, Slider, Switch, FormControlLabel,
  Select, FormControl, InputLabel, Card, CardContent, CardActions, Grid,
  Accordion, AccordionSummary, AccordionDetails, Alert, Checkbox, Radio, RadioGroup,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import {
  Bookmark as BookmarkIcon, BookmarkBorder as BookmarkBorderIcon,
  Download as DownloadIcon, Share as ShareIcon, MoreVert as MoreIcon,
  ZoomIn as ZoomInIcon, ZoomOut as ZoomOutIcon, ContentCopy as CopyIcon,
  Add as AddIcon, Close as CloseIcon, History as HistoryIcon, Star as StarIcon,
  Refresh as RefreshIcon, Search as SearchIcon, Lock as LockIcon,
  Print as PrintIcon, Fullscreen as FullscreenIcon, Translate as TranslateIcon,
  Code as CodeIcon, ArrowBack as BackIcon, ArrowForward as ForwardIcon,
  Home as HomeIcon, Settings as SettingsIcon, Person as PersonIcon,
  Security as SecurityIcon, VpnKey as VpnKeyIcon, Shield as ShieldIcon,
  Speed as SpeedIcon, Public as PublicIcon, Mic as MicIcon, PhotoCamera as CameraIcon,
  Delete as DeleteIcon, OpenInNew as OpenIcon, Folder as FolderIcon,
  Pause as PauseIcon, PlayArrow as ResumeIcon, Error as ErrorIcon,
  CheckCircle as SuccessIcon, Schedule as PendingIcon, Fingerprint as FingerprintIcon,
  Block as AdBlockIcon, People as MultiAccountIcon, Language as LanguageIcon,
  Visibility as VisibilityIcon, VisibilityOff as VisibilityOffIcon,
  TrendingUp as TrendingIcon, Extension as ExtensionIcon, Palette as PaletteIcon,
  Notifications as NotificationsIcon, Storage as StorageIcon, CloudSync as SyncIcon,
  Key as KeyIcon, ExpandMore as ExpandMoreIcon, Keyboard as KeyboardIcon,
  Clear as ClearIcon, FileCopy as FileCopyIcon, Link as LinkIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useBypass } from '@/hooks/useBypass';
import { useVPN } from '@/hooks/useVPN';
import VPNSelector from '@/components/VPNSelector';

// ==================== TYPES ====================
interface TabInfo {
  id: string;
  url: string;
  title: string;
  favicon?: string;
  isLoading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  isBookmarked: boolean;
  accountGroup: string;
  fingerprintProfile: string;
}

interface HistoryItem {
  id: number;
  title: string;
  url: string;
  visitCount: number;
  lastVisited: string;
  accountGroup: string;
}

interface BookmarkItem {
  id: number;
  title: string;
  url: string;
  favicon?: string;
  addedAt: string;
  folder: string;
}

interface DownloadItem {
  id: string;
  filename: string;
  url: string;
  path?: string;
  totalBytes: number;
  receivedBytes: number;
  status: 'pending' | 'downloading' | 'completed' | 'failed' | 'paused';
  timestamp: string;
  mimeType: string;
  speed: number;
  eta: number;
}

interface AccountGroup {
  id: string;
  name: string;
  color: string;
  icon: string;
}

interface FingerprintProfile {
  id: string;
  name: string;
  userAgent: string;
  platform: string;
  languages: string[];
  screenResolution: string;
  timezone: string;
  canvasNoise: number;
  webglNoise: number;
  audioNoise: number;
  webrtcMode: 'real' | 'disabled' | 'spoofed';
  hardwareConcurrency: number;
  deviceMemory: number;
  colorDepth: number;
}

interface BrowserSettings {
  startupPage: 'home' | 'newtab' | 'restore';
  downloadPath: string;
  askDownloadLocation: boolean;
  theme: 'dark' | 'light' | 'system';
  showBookmarksBar: boolean;
  showTrending: boolean;
  showQuickLinks: boolean;
  animations: boolean;
  blockTrackers: boolean;
  sendDoNotTrack: boolean;
  clearOnExit: boolean;
  saveHistory: boolean;
  savePasswords: boolean;
  searchEngine: 'google' | 'yandex' | 'duckduckgo' | 'bing';
  searchSuggestions: boolean;
  autoOpenDownloads: boolean;
  hardwareAcceleration: boolean;
  proxyMode: 'none' | 'system' | 'custom';
  customProxy: string;
}

// ==================== CONSTANTS ====================
const DEFAULT_FINGERPRINTS: FingerprintProfile[] = [
  {
    id: 'default', name: '🛡️ Стандартный',
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    platform: typeof navigator !== 'undefined' ? navigator.platform : 'Win32',
    languages: typeof navigator !== 'undefined' ? (navigator.languages as string[]) : ['ru-RU', 'ru'],
    screenResolution: '1920x1080', timezone: 'Europe/Moscow',
    canvasNoise: 0, webglNoise: 0, audioNoise: 0, webrtcMode: 'real',
    hardwareConcurrency: 8, deviceMemory: 8, colorDepth: 24,
  },
  {
    id: 'private', name: '🔒 Приватный',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    platform: 'Win32', languages: ['en-US', 'en'], screenResolution: '1920x1080', timezone: 'America/New_York',
    canvasNoise: 0.3, webglNoise: 0.2, audioNoise: 0.1, webrtcMode: 'disabled',
    hardwareConcurrency: 4, deviceMemory: 4, colorDepth: 24,
  },
  {
    id: 'paranoid', name: '🥷 Параноидальный',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
    platform: 'MacIntel', languages: ['fr-FR', 'fr', 'en'], screenResolution: '2560x1440', timezone: 'Europe/London',
    canvasNoise: 0.8, webglNoise: 0.7, audioNoise: 0.5, webrtcMode: 'spoofed',
    hardwareConcurrency: 2, deviceMemory: 2, colorDepth: 16,
  },
];

const DEFAULT_ACCOUNT_GROUPS: AccountGroup[] = [
  { id: 'personal', name: '🏠 Личное', color: '#ff6b6b', icon: '🏠' },
  { id: 'work', name: '💼 Работа', color: '#74b9ff', icon: '💼' },
  { id: 'social', name: '👥 Соцсети', color: '#a4d0ff', icon: '👥' },
  { id: 'private', name: '🔒 Приватное', color: '#9b59b6', icon: '🔒' },
];

const DEFAULT_SETTINGS: BrowserSettings = {
  startupPage: 'home', downloadPath: '', askDownloadLocation: true,
  theme: 'dark', showBookmarksBar: false, showTrending: true, showQuickLinks: true, animations: true,
  blockTrackers: true, sendDoNotTrack: true, clearOnExit: false, saveHistory: true, savePasswords: false,
  searchEngine: 'google', searchSuggestions: true, autoOpenDownloads: false,
  hardwareAcceleration: true, proxyMode: 'none', customProxy: '',
};

const SEARCH_ENGINES = {
  google: 'https://www.google.com/search?q=',
  yandex: 'https://yandex.ru/search/?text=',
  duckduckgo: 'https://duckduckgo.com/?q=',
  bing: 'https://www.bing.com/search?q=',
};

// ==================== COMPONENT ====================
export default function BrowserPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { subscription } = useSubscription();
  const { bypassEnabled, toggleBypass, whitelist, addToWhitelist, removeFromWhitelist } = useBypass();
  const { vpnEnabled, isConnecting, servers, currentServer, connectVPN, disconnectVPN, toggleVPN } = useVPN();
  
  // ==================== STATE ====================
  const [tabs, setTabs] = useState<TabInfo[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [sidebarTab, setSidebarTab] = useState(0);
  const [urlInput, setUrlInput] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  
  // Menus
  const [contextMenu, setContextMenu] = useState<{ mouseX: number; mouseY: number; tabId?: string } | null>(null);
  const [vpnSelectorOpen, setVpnSelectorOpen] = useState(false);
  const [profileAnchorEl, setProfileAnchorEl] = useState<null | HTMLElement>(null);
  const [accountMenuAnchor, setAccountMenuAnchor] = useState<null | HTMLElement>(null);
  
  // Dialogs
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [downloadsDialogOpen, setDownloadsDialogOpen] = useState(false);
  const [fingerprintDialogOpen, setFingerprintDialogOpen] = useState(false);
  const [adblockDialogOpen, setAdblockDialogOpen] = useState(false);
  
  // Features
  const [accountGroups] = useState<AccountGroup[]>(DEFAULT_ACCOUNT_GROUPS);
  const [activeAccountGroup, setActiveAccountGroup] = useState<string>('personal');
  const [fingerprintProfiles, setFingerprintProfiles] = useState<FingerprintProfile[]>(DEFAULT_FINGERPRINTS);
  const [activeFingerprint, setActiveFingerprint] = useState<string>('default');
  const [editingFingerprint, setEditingFingerprint] = useState<FingerprintProfile | null>(null);
  const [adBlockEnabled, setAdBlockEnabled] = useState(true);
  
  // Settings
  const [settings, setSettings] = useState<BrowserSettings>(DEFAULT_SETTINGS);
  const [settingsTab, setSettingsTab] = useState('general');
  const [proxySettings, setProxySettings] = useState({
    enabled: false, mode: 'none' as 'none' | 'vpn' | 'tor' | 'http', httpProxy: '', spoofWebRTC: true,
  });
  const [newWhitelistDomain, setNewWhitelistDomain] = useState('');
  
  const webviewRefs = useRef<Map<string, any>>(new Map());
  const speechRecognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTab = tabs.find(t => t.id === activeTabId);

  // ==================== KEYBOARD SHORTCUTS ====================
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      const isAlt = e.altKey;
      
      if (isCtrl) {
        switch (e.key.toLowerCase()) {
          case 't': e.preventDefault(); handleNewTab(); break;
          case 'w': e.preventDefault(); if (activeTabId) handleCloseTab(activeTabId); break;
          case 'r': e.preventDefault(); handleNavigate('refresh'); break;
          case 'd': e.preventDefault(); handleToggleBookmark(); break;
          case 'f': case 'l': e.preventDefault(); (document.querySelector('input') as HTMLInputElement)?.select(); break;
          case 'j': e.preventDefault(); setDownloadsDialogOpen(true); break;
          case 'h': e.preventDefault(); router.push('/history'); break;
          case 's': e.preventDefault(); setSettingsDialogOpen(true); break;
          case '=': case '+': e.preventDefault(); handleZoomIn(); break;
          case '-': e.preventDefault(); handleZoomOut(); break;
          case '0': e.preventDefault(); setZoomLevel(1); getWebview()?.setZoomFactor(1); break;
        }
      }
      if (isAlt) {
        switch (e.key.toLowerCase()) {
          case 'arrowleft': e.preventDefault(); handleNavigate('back'); break;
          case 'arrowright': e.preventDefault(); handleNavigate('forward'); break;
          case 'home': e.preventDefault(); handleNavigate('home'); break;
        }
      }
      if (e.key === 'F5') { e.preventDefault(); handleNavigate('refresh'); }
      if (e.key === 'Escape') { setContextMenu(null); getWebview()?.stop(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTabId]);

  // ==================== INITIALIZATION ====================
  useEffect(() => {
    const initialUrl = (router.query.url as string) || 'https://www.google.com';
    const newTab: TabInfo = {
      id: Date.now().toString(), url: initialUrl, title: '', isLoading: true,
      canGoBack: false, canGoForward: false, isBookmarked: false,
      accountGroup: activeAccountGroup, fingerprintProfile: activeFingerprint,
    };
    setTabs([newTab]);
    setActiveTabId(newTab.id);
    loadAllData();
    initSpeechRecognition();
    
    if (typeof window !== 'undefined' && window.electron) {
      window.electron.getProxy().then((p: any) => setProxySettings(p || { enabled: false, mode: 'none', httpProxy: '', spoofWebRTC: true })).catch(() => {});
      window.electron.getAdBlockStats().then((s: any) => setAdBlockEnabled(s?.enabled ?? true)).catch(() => {});
    }
  }, []);

  const loadAllData = () => {
    try {
      const savedBookmarks = localStorage.getItem('warpfox-bookmarks');
      if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));
      const savedHistory = localStorage.getItem('warpfox-history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));
      const savedDownloads = localStorage.getItem('warpfox-downloads');
      if (savedDownloads) setDownloads(JSON.parse(savedDownloads));
      const savedSettings = localStorage.getItem('warpfox-settings');
      if (savedSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });
      const savedFingerprints = localStorage.getItem('warpfox-fingerprints');
      if (savedFingerprints) setFingerprintProfiles(JSON.parse(savedFingerprints));
    } catch (error) { console.error('Failed to load data:', error); }
  };

  const saveData = (key: string, data: any) => {
    try { localStorage.setItem(`warpfox-${key}`, JSON.stringify(data)); } catch (error) {}
  };

  const initSpeechRecognition = () => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      speechRecognitionRef.current = new SpeechRecognition();
      speechRecognitionRef.current.continuous = false;
      speechRecognitionRef.current.interimResults = false;
      speechRecognitionRef.current.lang = 'ru-RU';
      speechRecognitionRef.current.onresult = (event: any) => handleVoiceSearch(event.results[0][0].transcript);
    }
  };

  // ==================== HELPERS ====================
  const getWebview = (tabId?: string) => document.querySelector(`webview[data-tab="${tabId || activeTabId}"]`) as any;

  const updateTabUrl = (tabId: string, url: string) => {
    setTabs(prev => prev.map(t => t.id === tabId ? { ...t, url, isLoading: true, title: '' } : t));
  };

  // ==================== TAB MANAGEMENT ====================
  const handleNewTab = (url = 'https://www.google.com') => {
    const newTab: TabInfo = {
      id: Date.now().toString(), url, title: '', isLoading: true,
      canGoBack: false, canGoForward: false, isBookmarked: bookmarks.some(b => b.url === url),
      accountGroup: activeAccountGroup, fingerprintProfile: activeFingerprint,
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const handleCloseTab = (tabId: string) => {
    setTabs(prev => {
      const newTabs = prev.filter(t => t.id !== tabId);
      if (newTabs.length === 0) {
        const homeTab: TabInfo = {
          id: Date.now().toString(), url: 'https://www.google.com', title: '', isLoading: true,
          canGoBack: false, canGoForward: false, isBookmarked: false,
          accountGroup: activeAccountGroup, fingerprintProfile: activeFingerprint,
        };
        setActiveTabId(homeTab.id);
        return [homeTab];
      }
      if (activeTabId === tabId) setActiveTabId(newTabs[newTabs.length - 1].id);
      return newTabs;
    });
  };

  const handleDuplicateTab = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab) handleNewTab(tab.url);
  };

  // ==================== NAVIGATION ====================
  const handleNavigate = useCallback((direction: 'back' | 'forward' | 'refresh' | 'home') => {
    if (direction === 'home') { router.push('/'); return; }
    const webview = getWebview();
    if (!webview) return;
    try {
      switch (direction) {
        case 'back': if (webview.canGoBack()) webview.goBack(); break;
        case 'forward': if (webview.canGoForward()) webview.goForward(); break;
        case 'refresh': webview.reload(); break;
      }
    } catch (error) {}
  }, [activeTabId]);

  const handleUrlSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && urlInput.trim()) {
      let url = urlInput.trim();
      if (!url.includes('.') && !url.startsWith('http')) {
        url = SEARCH_ENGINES[settings.searchEngine] + encodeURIComponent(url);
      } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      updateTabUrl(activeTabId, url);
    }
  };

  // ==================== VOICE & IMAGE ====================
  const handleVoiceSearch = (query: string) => {
    updateTabUrl(activeTabId, SEARCH_ENGINES[settings.searchEngine] + encodeURIComponent(query));
  };

  const startVoiceSearch = () => {
    if (speechRecognitionRef.current) {
      try { speechRecognitionRef.current.start(); } catch (error) {}
    }
  };

  const handleImageSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) { toast.info(`🔍 Поиск: ${file.name}`); }
  };

  // ==================== BOOKMARKS ====================
  const handleToggleBookmark = () => {
    if (!activeTab?.title) return;
    const isBookmarked = bookmarks.some(b => b.url === activeTab.url);
    if (isBookmarked) {
      const newBookmarks = bookmarks.filter(b => b.url !== activeTab.url);
      setBookmarks(newBookmarks); saveData('bookmarks', newBookmarks);
    } else {
      const newBookmark: BookmarkItem = {
        id: Date.now(), title: activeTab.title, url: activeTab.url,
        favicon: activeTab.favicon, addedAt: new Date().toISOString(), folder: 'Основные',
      };
      const newBookmarks = [...bookmarks, newBookmark];
      setBookmarks(newBookmarks); saveData('bookmarks', newBookmarks);
    }
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, isBookmarked: !t.isBookmarked } : t));
  };

  // ==================== DOWNLOADS ====================
  const handleDownload = async () => {
    if (!activeTab) return;
    const downloadId = `dl_${Date.now()}`;
    const filename = `${activeTab.title?.replace(/[^a-z0-9]/gi, '_') || 'page'}.html`;
    const newDownload: DownloadItem = {
      id: downloadId, filename, url: activeTab.url, totalBytes: 10000000, receivedBytes: 0,
      status: 'pending', timestamp: new Date().toISOString(), mimeType: 'text/html', speed: 0, eta: 0,
    };
    setDownloads(prev => [newDownload, ...prev]);
    simulateDownload(downloadId);
  };

  const simulateDownload = (id: string) => {
    updateDownloadStatus(id, 'downloading');
    const interval = setInterval(() => {
      setDownloads(prev => {
        const d = prev.find(dl => dl.id === id);
        if (!d) { clearInterval(interval); return prev; }
        const newReceived = Math.min(d.totalBytes, d.receivedBytes + 500000);
        if (newReceived >= d.totalBytes) {
          clearInterval(interval);
          return prev.map(dl => dl.id === id ? { ...dl, receivedBytes: dl.totalBytes, status: 'completed', path: `C:/Downloads/${dl.filename}` } : dl);
        }
        return prev.map(dl => dl.id === id ? { ...dl, receivedBytes: newReceived, speed: 500000, eta: (d.totalBytes - newReceived) / 500000 } : dl);
      });
    }, 100);
  };

  const updateDownloadStatus = (id: string, status: DownloadItem['status']) => {
    setDownloads(prev => { const updated = prev.map(d => d.id === id ? { ...d, status } : d); saveData('downloads', updated); return updated; });
  };

  const pauseDownload = (id: string) => updateDownloadStatus(id, 'paused');
  const resumeDownload = (id: string) => { updateDownloadStatus(id, 'downloading'); simulateDownload(id); };
  const cancelDownload = (id: string) => setDownloads(prev => { const updated = prev.filter(d => d.id !== id); saveData('downloads', updated); return updated; });
  const clearCompletedDownloads = () => setDownloads(prev => { const updated = prev.filter(d => d.status !== 'completed'); saveData('downloads', updated); return updated; });

  // ==================== ZOOM ====================
  const handleZoomIn = () => { const w = getWebview(); if (w) { const z = Math.min(3, zoomLevel + 0.1); setZoomLevel(z); w.setZoomFactor(z); } };
  const handleZoomOut = () => { const w = getWebview(); if (w) { const z = Math.max(0.3, zoomLevel - 0.1); setZoomLevel(z); w.setZoomFactor(z); } };

  // ==================== WEBVIEW HANDLERS ====================
  const handleWebViewLoadStart = useCallback((tabId: string) => {
    setTabs(prev => prev.map(t => t.id === tabId ? { ...t, isLoading: true } : t));
  }, []);

  const handleWebViewLoadStop = useCallback((tabId: string) => {
    setTabs(prev => prev.map(t => t.id === tabId ? { ...t, isLoading: false } : t));
    const w = getWebview(tabId);
    if (w && tabId === activeTabId) {
      const currentUrl = w.getURL();
      if (currentUrl && !currentUrl.startsWith('about:') && !currentUrl.startsWith('chrome:')) {
        setUrlInput(currentUrl);
        setTabs(prev => prev.map(t => t.id === tabId ? { ...t, url: currentUrl, canGoBack: w.canGoBack?.() || false, canGoForward: w.canGoForward?.() || false } : t));
      }
    }
  }, [activeTabId]);

  const handleWebViewTitleChange = useCallback((tabId: string, title: string) => {
    if (title && title !== 'about:blank') {
      setTabs(prev => prev.map(t => t.id === tabId ? { ...t, title } : t));
      if (tabId === activeTabId) document.title = `${title} - WarpFox`;
    }
  }, [activeTabId]);

  const handleWebViewUrlChange = useCallback((tabId: string, url: string) => {
    if (url && !url.startsWith('about:') && !url.startsWith('chrome:') && !url.startsWith('devtools:')) {
      setTabs(prev => prev.map(t => t.id === tabId ? { ...t, url } : t));
      if (tabId === activeTabId) setUrlInput(url);
    }
  }, [activeTabId]);

  const handleWebViewFaviconChange = useCallback((tabId: string, favicon: string) => {
    setTabs(prev => prev.map(t => t.id === tabId ? { ...t, favicon } : t));
  }, []);

  // ==================== UTILITIES ====================
  const openInBrowser = () => { if (activeTab?.url && window.electron) window.electron.openExternal(activeTab.url); };
  const handleShare = () => { if (activeTab) { navigator.clipboard?.writeText(activeTab.url); toast.success('📋 Ссылка скопирована'); } };
  const getDomain = (url: string) => { try { return new URL(url).hostname.replace('www.', ''); } catch { return url; } };
  const formatBytes = (b: number) => b === 0 ? '0 B' : `${(b / 1024 / 1024).toFixed(1)} MB`;
  const formatTime = (s: number) => !s || s === Infinity ? '--' : s < 60 ? `${Math.round(s)}с` : `${Math.floor(s / 60)}м`;
  const handleLogout = () => { logout(); router.push('/'); };
  const handleContextMenu = (e: React.MouseEvent, tabId?: string) => { e.preventDefault(); setContextMenu({ mouseX: e.clientX - 2, mouseY: e.clientY - 4, tabId }); };

  // ==================== FINGERPRINT ====================
  const saveFingerprintProfile = (profile: FingerprintProfile) => {
    const updated = fingerprintProfiles.map(p => p.id === profile.id ? profile : p);
    setFingerprintProfiles(updated); saveData('fingerprints', updated);
    setEditingFingerprint(null);
  };
  const createNewFingerprint = () => {
    const newProfile: FingerprintProfile = {
      id: `fp_${Date.now()}`, name: 'Новый профиль',
      userAgent: navigator.userAgent, platform: navigator.platform,
      languages: navigator.languages as string[], screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      canvasNoise: 0.2, webglNoise: 0.1, audioNoise: 0.05, webrtcMode: 'real',
      hardwareConcurrency: navigator.hardwareConcurrency || 4, deviceMemory: (navigator as any).deviceMemory || 4,
      colorDepth: screen.colorDepth || 24,
    };
    setFingerprintProfiles([...fingerprintProfiles, newProfile]);
    setEditingFingerprint(newProfile);
  };
  const deleteFingerprint = (id: string) => {
    if (id === 'default') return;
    const updated = fingerprintProfiles.filter(p => p.id !== id);
    setFingerprintProfiles(updated); saveData('fingerprints', updated);
    if (activeFingerprint === id) setActiveFingerprint('default');
  };

  // ==================== RENDER ====================
  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#0f0f1a' }}>
      {/* Title Bar */}
      <Box sx={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: 'rgba(15,15,26,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.08)', px: 1, flexShrink: 0 }} className="titlebar-drag">
        <Box sx={{ width: 80 }} />
        <Typography variant="body2" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #ff6b6b 0%, #74b9ff 100%)', backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>🦊 WarpFox</Typography>
        <Box sx={{ display: 'flex', gap: 0.5, width: 80, justifyContent: 'flex-end' }} className="titlebar-no-drag">
          <IconButton size="small" onClick={() => window.electron?.minimize()}><svg width="16" height="16"><rect x="2" y="12" width="12" height="1" fill="#b8b8d0" /></svg></IconButton>
          <IconButton size="small" onClick={() => window.electron?.maximize()}><svg width="16" height="16"><rect x="2" y="2" width="12" height="12" fill="none" stroke="#b8b8d0" strokeWidth="1" /></svg></IconButton>
          <IconButton size="small" onClick={() => window.electron?.close()} sx={{ '&:hover': { bgcolor: '#ff4757' } }}><svg width="16" height="16"><path d="M4 4L12 12M12 4L4 12" stroke="#b8b8d0" strokeWidth="1.5" /></svg></IconButton>
        </Box>
      </Box>

      {/* Tabs Bar */}
      <Box sx={{ display: 'flex', bgcolor: '#0f0f1a', borderBottom: '1px solid rgba(255,255,255,0.05)', overflowX: 'auto', flexShrink: 0, '&::-webkit-scrollbar': { height: 3 } }}>
        <Box sx={{ display: 'flex', flex: 1 }}>
          {tabs.map(tab => (
            <Box key={tab.id} onContextMenu={(e) => handleContextMenu(e, tab.id)} sx={{ display: 'flex', alignItems: 'center', minWidth: 180, maxWidth: 260, height: 36, px: 1.5, mr: 0.5, bgcolor: activeTabId === tab.id ? '#1a1a2e' : 'transparent', borderTopLeftRadius: 8, borderTopRightRadius: 8, border: '1px solid', borderColor: activeTabId === tab.id ? '#ff6b6b' : 'transparent', cursor: 'pointer', '&:hover': { bgcolor: activeTabId === tab.id ? '#1a1a2e' : 'rgba(255,255,255,0.05)' } }} onClick={() => setActiveTabId(tab.id)}>
              {tab.isLoading ? <CircularProgress size={14} sx={{ mr: 1, color: '#ff6b6b' }} /> : tab.favicon ? <Box component="img" src={tab.favicon} sx={{ width: 16, height: 16, mr: 1, borderRadius: '50%' }} /> : <LanguageIcon sx={{ fontSize: 14, mr: 1, color: '#b8b8d0' }} />}
              <Typography variant="body2" noWrap sx={{ flex: 1, fontSize: '0.8rem', color: '#fff' }}>{tab.title || 'Новая вкладка'}</Typography>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: accountGroups.find(g => g.id === tab.accountGroup)?.color || '#ff6b6b', mr: 1 }} />
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleCloseTab(tab.id); }} sx={{ ml: 0.5, opacity: 0.5, '&:hover': { opacity: 1, color: '#ff4757' } }}><CloseIcon sx={{ fontSize: 14 }} /></IconButton>
            </Box>
          ))}
        </Box>
        <Tooltip title="Новая вкладка (Ctrl+T)"><IconButton size="small" onClick={() => handleNewTab()} sx={{ mx: 1, color: '#b8b8d0' }}><AddIcon /></IconButton></Tooltip>
      </Box>

      {/* Main Toolbar */}
      <Box sx={{ display: 'flex', alignItems: 'center', px: 1.5, py: 1, bgcolor: '#1a1a2e', borderBottom: '1px solid rgba(255,255,255,0.05)', gap: 1, flexShrink: 0 }}>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Назад (Alt+←)"><span><IconButton size="small" onClick={() => handleNavigate('back')} disabled={!activeTab?.canGoBack}><BackIcon fontSize="small" /></IconButton></span></Tooltip>
          <Tooltip title="Вперед (Alt+→)"><span><IconButton size="small" onClick={() => handleNavigate('forward')} disabled={!activeTab?.canGoForward}><ForwardIcon fontSize="small" /></IconButton></span></Tooltip>
          <Tooltip title="Обновить (Ctrl+R)"><IconButton size="small" onClick={() => handleNavigate('refresh')}><RefreshIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Домой (Alt+Home)"><IconButton size="small" onClick={() => handleNavigate('home')}><HomeIcon fontSize="small" /></IconButton></Tooltip>
        </Box>

        <TextField fullWidth size="small" placeholder="Введите адрес или поиск..." value={urlInput} onChange={(e) => setUrlInput(e.target.value)} onKeyPress={handleUrlSubmit}
          InputProps={{
            startAdornment: <InputAdornment position="start">{activeTab?.url?.startsWith('https') ? <LockIcon sx={{ fontSize: 16, color: '#2ed573' }} /> : <SearchIcon sx={{ fontSize: 16, color: '#b8b8d0' }} />}</InputAdornment>,
            endAdornment: <InputAdornment position="end">
              <Tooltip title="Голосовой поиск"><IconButton size="small" onClick={startVoiceSearch}><MicIcon fontSize="small" /></IconButton></Tooltip>
              <Tooltip title="Поиск по картинке"><IconButton size="small" onClick={() => fileInputRef.current?.click()}><CameraIcon fontSize="small" /></IconButton></Tooltip>
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageSearch} />
              {urlInput && <Tooltip title="Очистить"><IconButton size="small" onClick={() => setUrlInput('')}><CloseIcon fontSize="small" /></IconButton></Tooltip>}
            </InputAdornment>,
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 30, bgcolor: 'rgba(255,255,255,0.03)', '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' }, '&.Mui-focused': { bgcolor: 'rgba(255,255,255,0.08)', boxShadow: '0 0 0 2px rgba(255,107,107,0.2)' } }, '& .MuiOutlinedInput-input': { py: 1 } }}
        />

        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title={`Группа: ${accountGroups.find(g => g.id === activeAccountGroup)?.name}`}><IconButton size="small" onClick={(e) => setAccountMenuAnchor(e.currentTarget)}><Badge variant="dot" sx={{ '& .MuiBadge-badge': { bgcolor: accountGroups.find(g => g.id === activeAccountGroup)?.color } }}><MultiAccountIcon fontSize="small" /></Badge></IconButton></Tooltip>
          <Tooltip title={`Fingerprint: ${fingerprintProfiles.find(f => f.id === activeFingerprint)?.name}`}><IconButton size="small" onClick={() => setFingerprintDialogOpen(true)} sx={{ color: activeFingerprint !== 'default' ? '#ffa502' : 'inherit' }}><FingerprintIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="AdBlock"><IconButton size="small" onClick={() => setAdblockDialogOpen(true)} sx={{ color: adBlockEnabled ? '#2ed573' : 'inherit' }}><AdBlockIcon fontSize="small" /></IconButton></Tooltip>
          
          <Tooltip title={vpnEnabled ? `VPN: ${currentServer?.name || 'Подключен'}` : 'VPN отключен'}>
            <IconButton size="small" onClick={() => setVpnSelectorOpen(true)} sx={{ color: vpnEnabled ? '#2ed573' : 'inherit' }}>
              {isConnecting ? <CircularProgress size={18} /> : <VpnKeyIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          
          <Tooltip title={bypassEnabled ? 'Обход активен' : 'Обход отключен'}><IconButton size="small" onClick={toggleBypass} sx={{ color: bypassEnabled ? '#ffa502' : 'inherit' }}><ShieldIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Загрузки (Ctrl+J)"><Badge badgeContent={downloads.filter(d => d.status === 'downloading').length} color="primary"><IconButton size="small" onClick={() => setDownloadsDialogOpen(true)}><DownloadIcon fontSize="small" /></IconButton></Badge></Tooltip>
          <Tooltip title={activeTab?.isBookmarked ? 'Удалить из закладок' : 'Добавить в закладки (Ctrl+D)'}><IconButton size="small" onClick={handleToggleBookmark}>{activeTab?.isBookmarked ? <BookmarkIcon fontSize="small" sx={{ color: '#ffa502' }} /> : <BookmarkBorderIcon fontSize="small" />}</IconButton></Tooltip>
          <Tooltip title="Настройки (Ctrl+S)"><IconButton size="small" onClick={() => setSettingsDialogOpen(true)}><SettingsIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Боковая панель"><IconButton size="small" onClick={() => setIsSidebarOpen(true)}><MoreIcon fontSize="small" /></IconButton></Tooltip>
          {isAuthenticated ? (
            <IconButton size="small" onClick={(e) => setProfileAnchorEl(e.currentTarget)}><Avatar sx={{ width: 32, height: 32, bgcolor: subscription?.active ? '#2ed573' : '#ff6b6b', fontSize: '0.9rem', fontWeight: 600 }}>{user?.name?.[0]?.toUpperCase() || 'U'}</Avatar></IconButton>
          ) : (
            <Chip label="Войти" size="small" onClick={() => router.push('/auth/login')} sx={{ bgcolor: '#ff6b6b', color: 'white', fontWeight: 600, '&:hover': { bgcolor: '#ff4757' } }} />
          )}
        </Box>
      </Box>

      {/* WebView Area */}
      <Box sx={{ flex: 1, bgcolor: '#fff', position: 'relative', minHeight: 0 }}>
        {tabs.map(tab => (
          <Box key={tab.id} sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: activeTabId === tab.id ? 'block' : 'none' }}>
            <webview data-tab={tab.id} src={tab.url} style={{ width: '100%', height: '100%', display: 'inline-flex' }}
              // @ts-ignore
              allowpopups="true" webpreferences="contextIsolation=no, nodeIntegration=false"
              onLoadStart={() => handleWebViewLoadStart(tab.id)}
              onLoadStop={() => handleWebViewLoadStop(tab.id)}
              onPageTitleUpdated={(e: any) => handleWebViewTitleChange(tab.id, e.title)}
              onDidNavigate={(e: any) => handleWebViewUrlChange(tab.id, e.url)}
              onDidNavigateInPage={(e: any) => handleWebViewUrlChange(tab.id, e.url)}
              onPageFaviconUpdated={(e: any) => e.favicons?.[0] && handleWebViewFaviconChange(tab.id, e.favicons[0])}
            />
          </Box>
        ))}
      </Box>

      {/* Context Menu */}
      <Menu open={contextMenu !== null} onClose={() => setContextMenu(null)} anchorReference="anchorPosition" anchorPosition={contextMenu !== null ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined} PaperProps={{ sx: { bgcolor: '#1a1a2e', minWidth: 200 } }}>
        <MenuItem onClick={() => { handleNewTab(); setContextMenu(null); }}><ListItemIcon><AddIcon fontSize="small" /></ListItemIcon><ListItemText>Новая вкладка</ListItemText><Typography variant="caption">Ctrl+T</Typography></MenuItem>
        {contextMenu?.tabId && (
          <>
            <MenuItem onClick={() => { handleDuplicateTab(contextMenu.tabId!); setContextMenu(null); }}><ListItemIcon><FileCopyIcon fontSize="small" /></ListItemIcon><ListItemText>Дублировать</ListItemText></MenuItem>
            <MenuItem onClick={() => { handleCloseTab(contextMenu.tabId!); setContextMenu(null); }}><ListItemIcon><CloseIcon fontSize="small" color="error" /></ListItemIcon><ListItemText sx={{ color: 'error.main' }}>Закрыть вкладку</ListItemText></MenuItem>
          </>
        )}
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={() => { handleNavigate('back'); setContextMenu(null); }} disabled={!activeTab?.canGoBack}><ListItemIcon><BackIcon /></ListItemIcon><ListItemText>Назад</ListItemText></MenuItem>
        <MenuItem onClick={() => { handleNavigate('forward'); setContextMenu(null); }} disabled={!activeTab?.canGoForward}><ListItemIcon><ForwardIcon /></ListItemIcon><ListItemText>Вперед</ListItemText></MenuItem>
        <MenuItem onClick={() => { handleNavigate('refresh'); setContextMenu(null); }}><ListItemIcon><RefreshIcon /></ListItemIcon><ListItemText>Обновить</ListItemText></MenuItem>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={() => { handleToggleBookmark(); setContextMenu(null); }}><ListItemIcon><BookmarkBorderIcon /></ListItemIcon><ListItemText>Добавить в закладки</ListItemText></MenuItem>
        <MenuItem onClick={() => { handleDownload(); setContextMenu(null); }}><ListItemIcon><DownloadIcon /></ListItemIcon><ListItemText>Сохранить страницу</ListItemText></MenuItem>
        <MenuItem onClick={() => { handleShare(); setContextMenu(null); }}><ListItemIcon><LinkIcon /></ListItemIcon><ListItemText>Копировать ссылку</ListItemText></MenuItem>
        <MenuItem onClick={() => { openInBrowser(); setContextMenu(null); }}><ListItemIcon><OpenIcon /></ListItemIcon><ListItemText>Открыть в браузере</ListItemText></MenuItem>
      </Menu>

      {/* Account Group Menu */}
      <Menu anchorEl={accountMenuAnchor} open={Boolean(accountMenuAnchor)} onClose={() => setAccountMenuAnchor(null)} PaperProps={{ sx: { mt: 1, minWidth: 240, bgcolor: '#1a1a2e' } }}>
        {accountGroups.map(g => <MenuItem key={g.id} onClick={() => { setActiveAccountGroup(g.id); setAccountMenuAnchor(null); }} selected={activeAccountGroup === g.id}><ListItemIcon><Typography fontSize={20}>{g.icon}</Typography></ListItemIcon><ListItemText primary={g.name} /><Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: g.color, ml: 1 }} /></MenuItem>)}
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={() => { setAccountMenuAnchor(null); router.push('/settings/accounts'); }}><ListItemIcon><SettingsIcon /></ListItemIcon><ListItemText primary="Управление группами" /></MenuItem>
      </Menu>

      {/* Profile Menu */}
      <Menu anchorEl={profileAnchorEl} open={Boolean(profileAnchorEl)} onClose={() => setProfileAnchorEl(null)} PaperProps={{ sx: { mt: 1, minWidth: 220, bgcolor: '#1a1a2e' } }}>
        <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: subscription?.active ? '#2ed573' : '#ff6b6b' }}>{user?.name?.[0]?.toUpperCase() || 'U'}</Avatar>
          <Box><Typography variant="body2" fontWeight={600}>{user?.name || 'Пользователь'}</Typography><Typography variant="caption" color="text.secondary">{user?.email || 'guest@warpfox.com'}</Typography></Box>
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={() => { router.push('/profile'); setProfileAnchorEl(null); }}><ListItemIcon><PersonIcon /></ListItemIcon><ListItemText primary="Профиль" /></MenuItem>
        <MenuItem onClick={() => { setSettingsDialogOpen(true); setProfileAnchorEl(null); }}><ListItemIcon><SettingsIcon /></ListItemIcon><ListItemText primary="Настройки" /></MenuItem>
        <MenuItem onClick={() => { router.push('/history'); setProfileAnchorEl(null); }}><ListItemIcon><HistoryIcon /></ListItemIcon><ListItemText primary="История" /></MenuItem>
        <MenuItem onClick={() => { setDownloadsDialogOpen(true); setProfileAnchorEl(null); }}><ListItemIcon><DownloadIcon /></ListItemIcon><ListItemText primary="Загрузки" /></MenuItem>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={handleLogout}><ListItemIcon><CloseIcon color="error" /></ListItemIcon><ListItemText primary="Выйти" sx={{ color: 'error.main' }} /></MenuItem>
      </Menu>

      {/* VPN Selector */}
      <VPNSelector open={vpnSelectorOpen} onClose={() => setVpnSelectorOpen(false)} />

      {/* Settings Dialog */}
      <Dialog open={settingsDialogOpen} onClose={() => setSettingsDialogOpen(false)} maxWidth="lg" fullWidth PaperProps={{ sx: { bgcolor: '#1a1a2e', maxHeight: '85vh', borderRadius: 4 } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', px: 3, py: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}><SettingsIcon sx={{ color: '#ff6b6b' }} /><Typography variant="h6" fontWeight={600}>Настройки</Typography></Box>
          <IconButton onClick={() => setSettingsDialogOpen(false)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, display: 'flex', minHeight: 550 }}>
          <Box sx={{ width: 240, borderRight: '1px solid rgba(255,255,255,0.08)', bgcolor: 'rgba(0,0,0,0.2)', p: 2 }}>
            <List>
              {[
                { id: 'general', icon: <SettingsIcon />, label: 'Общие' },
                { id: 'appearance', icon: <PaletteIcon />, label: 'Внешний вид' },
                { id: 'privacy', icon: <SecurityIcon />, label: 'Приватность' },
                { id: 'adblock', icon: <AdBlockIcon />, label: 'Блокировка рекламы' },
                { id: 'downloads', icon: <DownloadIcon />, label: 'Загрузки' },
                { id: 'shortcuts', icon: <KeyboardIcon />, label: 'Горячие клавиши' },
              ].map(item => (
                <ListItem key={item.id} onClick={() => setSettingsTab(item.id)} sx={{ bgcolor: settingsTab === item.id ? 'rgba(255,107,107,0.15)' : 'transparent', color: settingsTab === item.id ? '#ff6b6b' : 'text.primary', borderRadius: 2, mb: 0.5, cursor: 'pointer' }}>
                  <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItem>
              ))}
            </List>
          </Box>
          <Box sx={{ flex: 1, p: 4, overflowY: 'auto', maxHeight: 550 }}>
            {settingsTab === 'general' && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>Общие настройки</Typography>
                <FormControl fullWidth sx={{ mb: 2 }}><InputLabel>Поисковая система</InputLabel><Select value={settings.searchEngine} onChange={(e) => setSettings({...settings, searchEngine: e.target.value as any})} label="Поисковая система" size="small"><MenuItem value="google">Google</MenuItem><MenuItem value="yandex">Yandex</MenuItem><MenuItem value="duckduckgo">DuckDuckGo</MenuItem><MenuItem value="bing">Bing</MenuItem></Select></FormControl>
                <FormControlLabel control={<Switch checked={settings.saveHistory} onChange={(e) => setSettings({...settings, saveHistory: e.target.checked})} />} label="Сохранять историю" />
                <FormControlLabel control={<Switch checked={settings.searchSuggestions} onChange={(e) => setSettings({...settings, searchSuggestions: e.target.checked})} />} label="Поисковые подсказки" />
              </Box>
            )}
            {settingsTab === 'appearance' && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>Внешний вид</Typography>
                <FormControl fullWidth sx={{ mb: 2 }}><InputLabel>Тема</InputLabel><Select value={settings.theme} onChange={(e) => setSettings({...settings, theme: e.target.value as any})} label="Тема" size="small"><MenuItem value="dark">Темная</MenuItem><MenuItem value="light">Светлая</MenuItem><MenuItem value="system">Системная</MenuItem></Select></FormControl>
                <FormControlLabel control={<Switch checked={settings.showTrending} onChange={(e) => setSettings({...settings, showTrending: e.target.checked})} />} label="Показывать 'В тренде'" />
                <FormControlLabel control={<Switch checked={settings.showQuickLinks} onChange={(e) => setSettings({...settings, showQuickLinks: e.target.checked})} />} label="Быстрые ссылки" />
                <FormControlLabel control={<Switch checked={settings.animations} onChange={(e) => setSettings({...settings, animations: e.target.checked})} />} label="Анимации" />
              </Box>
            )}
            {settingsTab === 'privacy' && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>Приватность</Typography>
                <FormControlLabel control={<Switch checked={settings.blockTrackers} onChange={(e) => setSettings({...settings, blockTrackers: e.target.checked})} />} label="Блокировать трекеры" />
                <FormControlLabel control={<Switch checked={settings.sendDoNotTrack} onChange={(e) => setSettings({...settings, sendDoNotTrack: e.target.checked})} />} label="Do Not Track" />
                <FormControlLabel control={<Switch checked={settings.clearOnExit} onChange={(e) => setSettings({...settings, clearOnExit: e.target.checked})} />} label="Очищать при выходе" />
              </Box>
            )}
            {settingsTab === 'adblock' && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>Блокировка рекламы</Typography>
                <Card sx={{ p: 3, mb: 3, bgcolor: adBlockEnabled ? 'rgba(46,213,115,0.08)' : 'rgba(255,255,255,0.03)' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="subtitle1">AdBlock {adBlockEnabled ? 'активен' : 'отключен'}</Typography>
                    <Switch checked={adBlockEnabled} onChange={async (e) => { setAdBlockEnabled(e.target.checked); if (window.electron) await window.electron.setAdBlock(e.target.checked); }} color="success" />
                  </Box>
                </Card>
                <Card sx={{ p: 3, bgcolor: 'rgba(255,255,255,0.03)' }}>
                  <Typography variant="subtitle1" gutterBottom>Белый список</Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <TextField fullWidth size="small" placeholder="example.com" value={newWhitelistDomain} onChange={(e) => setNewWhitelistDomain(e.target.value)} />
                    <Button variant="contained" onClick={() => { if (newWhitelistDomain) { addToWhitelist(newWhitelistDomain); setNewWhitelistDomain(''); } }}>Добавить</Button>
                  </Box>
                  <List dense>{whitelist.map(d => <ListItem key={d} secondaryAction={<IconButton size="small" onClick={() => removeFromWhitelist(d)}><CloseIcon /></IconButton>}><ListItemText primary={d} /></ListItem>)}</List>
                </Card>
              </Box>
            )}
            {settingsTab === 'shortcuts' && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>Горячие клавиши</Typography>
                <TableContainer><Table size="small"><TableBody>
                  {[['Новая вкладка','Ctrl+T'],['Закрыть вкладку','Ctrl+W'],['Обновить','Ctrl+R'],['Закладка','Ctrl+D'],['Найти','Ctrl+F'],['Загрузки','Ctrl+J'],['История','Ctrl+H'],['Настройки','Ctrl+S']].map(([a,b]) => <TableRow key={a}><TableCell>{a}</TableCell><TableCell><Chip label={b} size="small" /></TableCell></TableRow>)}
                </TableBody></Table></TableContainer>
              </Box>
            )}
          </Box>
        </DialogContent>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setSettingsDialogOpen(false)}>Отмена</Button>
          <Button variant="contained" onClick={() => { saveData('settings', settings); setSettingsDialogOpen(false); toast.success('✅ Настройки сохранены'); }} startIcon={<SuccessIcon />} sx={{ bgcolor: '#ff6b6b', '&:hover': { bgcolor: '#ff4757' } }}>Сохранить</Button>
        </DialogActions>
      </Dialog>

      {/* Downloads Dialog */}
      <Dialog open={downloadsDialogOpen} onClose={() => setDownloadsDialogOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { bgcolor: '#1a1a2e', maxHeight: '70vh' } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between' }}><Box sx={{ display: 'flex', gap: 1 }}><DownloadIcon /><Typography variant="h6">Загрузки</Typography></Box><IconButton onClick={() => setDownloadsDialogOpen(false)}><CloseIcon /></IconButton></DialogTitle>
        <Box sx={{ p: 2, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <Button variant="outlined" size="small" startIcon={<FolderIcon />}>Открыть папку</Button>
          <Button variant="outlined" size="small" color="error" startIcon={<DeleteIcon />} onClick={clearCompletedDownloads} sx={{ ml: 1 }}>Очистить завершенные</Button>
        </Box>
        <DialogContent sx={{ p: 2 }}>
          {downloads.length === 0 ? <Typography color="text.secondary" align="center" sx={{ py: 4 }}>Нет загрузок</Typography> : downloads.map(d => (
            <Card key={d.id} sx={{ mb: 2, bgcolor: 'rgba(255,255,255,0.03)' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Box><Typography variant="body2" fontWeight={600}>{d.filename}</Typography><Typography variant="caption">{getDomain(d.url)}</Typography></Box>
                  <Box>{d.status === 'completed' ? <SuccessIcon color="success" /> : d.status === 'downloading' ? <DownloadIcon color="primary" /> : d.status === 'paused' ? <PauseIcon /> : <PendingIcon />}</Box>
                </Box>
                {d.status === 'downloading' && <LinearProgress variant="determinate" value={(d.receivedBytes / d.totalBytes) * 100} sx={{ my: 1, height: 6, borderRadius: 3 }} />}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {d.status === 'downloading' && <><IconButton size="small" onClick={() => pauseDownload(d.id)}><PauseIcon /></IconButton><IconButton size="small" color="error" onClick={() => cancelDownload(d.id)}><CloseIcon /></IconButton></>}
                  {d.status === 'paused' && <><IconButton size="small" onClick={() => resumeDownload(d.id)}><ResumeIcon /></IconButton><IconButton size="small" color="error" onClick={() => cancelDownload(d.id)}><CloseIcon /></IconButton></>}
                  {d.status === 'completed' && <Button size="small" startIcon={<FolderIcon />} onClick={() => window.electron?.openExternal?.(d.path || '')}>Открыть</Button>}
                </Box>
              </CardContent>
            </Card>
          ))}
        </DialogContent>
      </Dialog>

      {/* Fingerprint Dialog */}
      <Dialog open={fingerprintDialogOpen} onClose={() => { setFingerprintDialogOpen(false); setEditingFingerprint(null); }} maxWidth="md" fullWidth PaperProps={{ sx: { bgcolor: '#1a1a2e' } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between' }}><Box sx={{ display: 'flex', gap: 1 }}><FingerprintIcon /><Typography variant="h6">Fingerprint Spoofer</Typography></Box><IconButton onClick={() => { setFingerprintDialogOpen(false); setEditingFingerprint(null); }}><CloseIcon /></IconButton></DialogTitle>
        <DialogContent sx={{ display: 'flex', p: 0, minHeight: 450 }}>
          <Box sx={{ width: 200, borderRight: '1px solid rgba(255,255,255,0.1)', p: 2 }}>
            <List dense>{fingerprintProfiles.map(p => <ListItem key={p.id} selected={activeFingerprint === p.id && !editingFingerprint} onClick={() => { if (!editingFingerprint) { setActiveFingerprint(p.id); setFingerprintDialogOpen(false); } }} secondaryAction={p.id !== 'default' && <IconButton size="small" onClick={() => setEditingFingerprint(p)}><SettingsIcon /></IconButton>} sx={{ borderRadius: 2, mb: 0.5, cursor: editingFingerprint ? 'default' : 'pointer' }}><ListItemText primary={p.name} /></ListItem>)}</List>
            <Button fullWidth startIcon={<AddIcon />} sx={{ mt: 2 }} onClick={createNewFingerprint} disabled={!!editingFingerprint}>Новый профиль</Button>
          </Box>
          <Box sx={{ flex: 1, p: 3 }}>
            {editingFingerprint ? (
              <Box>
                <TextField fullWidth label="Название" value={editingFingerprint.name} onChange={(e) => setEditingFingerprint({...editingFingerprint, name: e.target.value})} size="small" sx={{ mb: 2 }} />
                <Accordion defaultExpanded sx={{ bgcolor: 'rgba(255,255,255,0.03)' }}><AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography>User Agent</Typography></AccordionSummary><AccordionDetails><TextField fullWidth multiline rows={3} value={editingFingerprint.userAgent} onChange={(e) => setEditingFingerprint({...editingFingerprint, userAgent: e.target.value})} size="small" /></AccordionDetails></Accordion>
                <Accordion sx={{ bgcolor: 'rgba(255,255,255,0.03)' }}><AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography>Шум</Typography></AccordionSummary><AccordionDetails><Typography variant="caption">Canvas: {Math.round(editingFingerprint.canvasNoise * 100)}%</Typography><Slider value={editingFingerprint.canvasNoise} onChange={(_, v) => setEditingFingerprint({...editingFingerprint, canvasNoise: v as number})} min={0} max={1} step={0.05} /></AccordionDetails></Accordion>
                <Box sx={{ display: 'flex', gap: 1, mt: 2 }}><Button variant="contained" onClick={() => saveFingerprintProfile(editingFingerprint)}>Сохранить</Button><Button onClick={() => setEditingFingerprint(null)}>Отмена</Button><Button color="error" onClick={() => deleteFingerprint(editingFingerprint.id)}>Удалить</Button></Box>
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 8 }}><FingerprintIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} /><Typography variant="h6">Выберите профиль</Typography></Box>
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
}